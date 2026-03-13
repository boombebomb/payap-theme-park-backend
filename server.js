#!/usr/bin/env node

/**
 * PayapPark MCP Server
 *
 * Provides MCP tools for:
 * - Supabase PostgreSQL queries
 * - Supabase Storage (3D model uploads)
 * - Rides management
 *
 * Usage: node server.js
 */

require('dotenv').config({ path: './api/.env' });
const express = require('express');
const { Pool } = require('pg');
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// ============================================================================
// Configuration
// ============================================================================

const SUPABASE_URL = process.env.SUPABASE_PROJECT_URL || 'https://hvdtdmgoeefpivhttudq.supabase.co';
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const DATABASE_URL = process.env.SUPABASE_URL; // PostgreSQL connection string

// ============================================================================
// Clients
// ============================================================================

// PostgreSQL Pool
const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

// Supabase Client (for Storage)
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

const BUCKET_NAME = 'ride-3d-models';

// ============================================================================
// MCP Protocol Handler
// ============================================================================

app.post('/', async (req, res) => {
  const { method, params, id } = req.body;

  try {
    if (method === 'tools/list') {
      return res.json({
        jsonrpc: '2.0',
        result: {
          tools: [
            {
              name: 'query_database',
              description: 'Run SQL query on Supabase PostgreSQL (SELECT, UPDATE, INSERT only)',
              inputSchema: {
                type: 'object',
                properties: {
                  sql: { type: 'string', description: 'SQL query to execute' },
                  params: { type: 'array', description: 'Optional query parameters' }
                },
                required: ['sql']
              }
            },
            {
              name: 'get_rides',
              description: 'Get all rides with zones and 3D model URLs',
              inputSchema: {
                type: 'object',
                properties: {}
              }
            },
            {
              name: 'update_ride_model',
              description: 'Update 3D model URL for a ride',
              inputSchema: {
                type: 'object',
                properties: {
                  ride_id: { type: 'string', description: 'UUID of the ride' },
                  model_url: { type: 'string', description: 'Public URL of the 3D model' }
                },
                required: ['ride_id', 'model_url']
              }
            },
            {
              name: 'create_storage_bucket',
              description: 'Create Supabase Storage bucket for 3D models',
              inputSchema: {
                type: 'object',
                properties: {
                  bucket_name: { type: 'string', description: 'Bucket name (default: ride-3d-models)' }
                }
              }
            },
            {
              name: 'upload_3d_model',
              description: 'Upload 3D model file to Supabase Storage',
              inputSchema: {
                type: 'object',
                properties: {
                  file_path: { type: 'string', description: 'Local file path to upload' },
                  storage_path: { type: 'string', description: 'Destination path in storage (e.g., rides/coaster.glb)' }
                },
                required: ['file_path', 'storage_path']
              }
            },
            {
              name: 'list_storage_files',
              description: 'List all files in Supabase Storage bucket',
              inputSchema: {
                type: 'object',
                properties: {
                  folder: { type: 'string', description: 'Optional folder path' }
                }
              }
            }
          ]
        },
        id
      });
    }

    if (method === 'tools/call') {
      const toolName = params.name;
      const args = params.arguments || {};

      // Tool: query_database
      if (toolName === 'query_database') {
        const { sql, params: queryParams } = args;

        // Block dangerous queries
        if (isDangerousQuery(sql)) {
          throw new Error('Dangerous query blocked (DROP, TRUNCATE, ALTER, etc.)');
        }

        const result = await pool.query(sql, queryParams || []);

        return res.json({
          jsonrpc: '2.0',
          result: {
            content: [{
              type: 'text',
              text: JSON.stringify(result.rows, null, 2)
            }]
          },
          id
        });
      }

      // Tool: get_rides
      if (toolName === 'get_rides') {
        const result = await pool.query(`
          SELECT
            r.id,
            r.name as ride_name,
            r.description,
            r.extra_price,
            r.capacity_per_round,
            r.status,
            r.model_3d_url,
            z.name as zone_name,
            z.id as zone_id
          FROM rides r
          JOIN zones z ON r.zone_id = z.id
          ORDER BY z.name, r.name
        `);

        return res.json({
          jsonrpc: '2.0',
          result: {
            content: [{
              type: 'text',
              text: JSON.stringify(result.rows, null, 2)
            }]
          },
          id
        });
      }

      // Tool: update_ride_model
      if (toolName === 'update_ride_model') {
        const { ride_id, model_url } = args;

        const result = await pool.query(
          'UPDATE rides SET model_3d_url = $1 WHERE id = $2 RETURNING *',
          [model_url, ride_id]
        );

        if (result.rows.length === 0) {
          throw new Error(`Ride with ID ${ride_id} not found`);
        }

        return res.json({
          jsonrpc: '2.0',
          result: {
            content: [{
              type: 'text',
              text: `✅ Updated ride: ${result.rows[0].name}\nModel URL: ${model_url}`
            }]
          },
          id
        });
      }

      // Tool: create_storage_bucket
      if (toolName === 'create_storage_bucket') {
        const bucketName = args.bucket_name || BUCKET_NAME;

        const { data, error } = await supabase.storage.createBucket(bucketName, {
          public: true,
          fileSizeLimit: 52428800, // 50MB
          allowedMimeTypes: ['model/gltf-binary', 'model/gltf+json', 'application/octet-stream']
        });

        if (error && !error.message.includes('already exists')) {
          throw new Error(error.message);
        }

        return res.json({
          jsonrpc: '2.0',
          result: {
            content: [{
              type: 'text',
              text: error?.message.includes('already exists')
                ? `✅ Bucket '${bucketName}' already exists`
                : `✅ Created bucket '${bucketName}'`
            }]
          },
          id
        });
      }

      // Tool: upload_3d_model
      if (toolName === 'upload_3d_model') {
        const { file_path, storage_path } = args;

        // Check if file exists
        if (!fs.existsSync(file_path)) {
          throw new Error(`File not found: ${file_path}`);
        }

        // Read file
        const fileBuffer = fs.readFileSync(file_path);
        const stats = fs.statSync(file_path);
        const sizeInMB = (stats.size / (1024 * 1024)).toFixed(2);

        // Check file size
        if (stats.size > 52428800) {
          throw new Error(`File too large: ${sizeInMB}MB (max 50MB)`);
        }

        // Upload to Supabase Storage
        const { data, error } = await supabase.storage
          .from(BUCKET_NAME)
          .upload(storage_path, fileBuffer, {
            contentType: 'model/gltf-binary',
            upsert: true
          });

        if (error) {
          throw new Error(error.message);
        }

        // Get public URL
        const { data: { publicUrl } } = supabase.storage
          .from(BUCKET_NAME)
          .getPublicUrl(storage_path);

        return res.json({
          jsonrpc: '2.0',
          result: {
            content: [{
              type: 'text',
              text: `✅ Uploaded: ${path.basename(file_path)} (${sizeInMB}MB)\n📦 Storage path: ${storage_path}\n🔗 Public URL: ${publicUrl}`
            }]
          },
          id
        });
      }

      // Tool: list_storage_files
      if (toolName === 'list_storage_files') {
        const folder = args.folder || '';

        const { data, error } = await supabase.storage
          .from(BUCKET_NAME)
          .list(folder);

        if (error) {
          throw new Error(error.message);
        }

        const fileList = data.map(file => ({
          name: file.name,
          size: `${(file.metadata?.size / 1024 / 1024).toFixed(2)}MB`,
          updated: file.updated_at
        }));

        return res.json({
          jsonrpc: '2.0',
          result: {
            content: [{
              type: 'text',
              text: JSON.stringify(fileList, null, 2)
            }]
          },
          id
        });
      }

      throw new Error(`Unknown tool: ${toolName}`);
    }

    throw new Error(`Unknown method: ${method}`);

  } catch (error) {
    console.error('Error:', error);
    return res.json({
      jsonrpc: '2.0',
      error: {
        code: -32603,
        message: error.message
      },
      id
    });
  }
});

// ============================================================================
// Helper Functions
// ============================================================================

function isDangerousQuery(sql) {
  const blocked = ['DROP ', 'TRUNCATE ', 'ALTER TABLE', 'CREATE TABLE', 'GRANT ', 'REVOKE '];
  const upper = sql.toUpperCase();
  return blocked.some(keyword => upper.includes(keyword));
}

// ============================================================================
// Health Check
// ============================================================================

app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

// ============================================================================
// Start Server
// ============================================================================

const PORT = process.env.PORT || 3002;

app.listen(PORT, () => {
  console.log(`🚀 PayapPark MCP Server running on http://localhost:${PORT}`);
  console.log(`📊 Database: ${DATABASE_URL ? 'Connected' : 'Not configured'}`);
  console.log(`📦 Storage: ${SUPABASE_URL}`);
  console.log(`\n🛠️  Available Tools:`);
  console.log(`  - query_database`);
  console.log(`  - get_rides`);
  console.log(`  - update_ride_model`);
  console.log(`  - create_storage_bucket`);
  console.log(`  - upload_3d_model`);
  console.log(`  - list_storage_files`);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('⏹️  Shutting down...');
  await pool.end();
  process.exit(0);
});
