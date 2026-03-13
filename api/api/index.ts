/**
 * Vercel Serverless Function Entry Point
 *
 * This file adapts the NestJS application to run as a Vercel Serverless Function.
 * It creates and caches the NestJS app instance across invocations for better performance.
 */
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { ExpressAdapter, NestExpressApplication } from '@nestjs/platform-express';
import express from 'express';

const server = express();

let app: NestExpressApplication;

async function bootstrap() {
    if (!app) {
        app = await NestFactory.create<NestExpressApplication>(
            AppModule,
            new ExpressAdapter(server),
        );

        app.enableCors({
            origin: process.env.CORS_ORIGIN?.split(',') || ['*'],
            credentials: true,
        });

        await app.init();
    }

    return server;
}

export default async function handler(req: any, res: any) {
    const instance = await bootstrap();
    instance(req, res);
}
