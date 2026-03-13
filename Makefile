# =============================================================================
# PayapPark Backend — Makefile
# =============================================================================
# Commands to build, run, and test all services
# =============================================================================

.PHONY: help install proto-gen start-api start-booking start-parkguard start-all stop-all clean

# Default target
help:
	@echo "📋 PayapPark Backend Commands:"
	@echo ""
	@echo "  make install        - Install dependencies for all services"
	@echo "  make proto-gen      - Generate code from .proto files"
	@echo "  make start-api      - Start API Gateway (Express)"
	@echo "  make start-booking  - Start Booking Service (Go)"
	@echo "  make start-parkguard- Start ParkGuard Service (Rust)"
	@echo "  make start-all      - Start all services"
	@echo "  make test-api       - Test API Gateway with Postman collection"
	@echo "  make clean          - Clean generated files"
	@echo ""

# Install dependencies
install:
	@echo "📦 Installing dependencies..."
	@echo "Installing Node.js dependencies..."
	cd services/api-gateway && npm install
	@echo "Installing Go dependencies..."
	cd services/booking-service && go mod download
	@echo "✅ Dependencies installed!"

# Generate proto files
proto-gen:
	@echo "🔧 Generating proto code..."
	@echo "⚠️  Prerequisites:"
	@echo "  - protoc compiler must be installed"
	@echo "  - protoc-gen-go and protoc-gen-go-grpc must be in PATH"
	@echo ""
	@echo "Run these first if not installed:"
	@echo "  sudo apt-get install -y protobuf-compiler"
	@echo "  go install google.golang.org/protobuf/cmd/protoc-gen-go@latest"
	@echo "  go install google.golang.org/grpc/cmd/protoc-gen-go-grpc@latest"
	@echo ""
	@mkdir -p services/booking-service/proto
	protoc --go_out=services/booking-service \
	       --go_opt=paths=source_relative \
	       --go-grpc_out=services/booking-service \
	       --go-grpc_opt=paths=source_relative \
	       protos/booking.proto
	@echo "✅ Proto files generated!"

# Start services
start-api:
	@echo "🚀 Starting API Gateway..."
	cd services/api-gateway && npm run start:dev

start-booking:
	@echo "🚀 Starting Booking Service..."
	cd services/booking-service && go run cmd/server/main.go

start-parkguard:
	@echo "🚀 Starting ParkGuard Service..."
	@echo "⚠️  Rust service not yet implemented"

# Start all (requires tmux or run in separate terminals)
start-all:
	@echo "🚀 Starting all services..."
	@echo "⚠️  Run each service in a separate terminal:"
	@echo "  Terminal 1: make start-api"
	@echo "  Terminal 2: make start-booking"
	@echo "  Terminal 3: make start-parkguard"

# Test with Postman
test-api:
	@echo "🧪 Testing API Gateway..."
	@echo "Import this collection into Postman:"
	@echo "  postman/PayapPark-API.postman_collection.json"
	@echo ""
	@echo "Or use Newman (Postman CLI):"
	@echo "  npm install -g newman"
	@echo "  newman run postman/PayapPark-API.postman_collection.json"

# Clean
clean:
	@echo "🧹 Cleaning generated files..."
	rm -rf services/api-gateway/dist
	rm -rf services/booking-service/proto/*.pb.go
	rm -rf services/parkguard-service/target
	@echo "✅ Clean complete!"
