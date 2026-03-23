```mermaid
erDiagram
    USER ||--|| PROFILE : "1:1 (1 user 1 profile)"
    USER ||--o{ BOOKING : "1:N (1 user many bookings)"
    USER ||--o{ TICKETSCAN : "1:N (1 staff many scans)"
    USER ||--o{ OTPRECORD : "1:N (1 user many OTP requests)"
    
    ZONE ||--o{ RIDE : "1:N (1 zone many rides)"
    RIDE ||--o{ RIDEROUND : "1:N (1 ride many rounds)"
    
    TICKETTYPE ||--o{ BOOKINGITEM : "1:N (1 type many bookings)"
    
    BOOKING ||--o{ BOOKINGITEM : "1:N (1 booking many items)"
    BOOKING ||--o{ RIDERESERVATION : "1:N (1 booking many reservations)"
    BOOKING ||--o{ PAYMENT : "1:N (1 booking many payments)"
    BOOKING ||--o{ TICKETSCAN : "1:N (1 booking many scans)"
    
    RIDEROUND ||--o{ RIDERESERVATION : "1:N (1 round many reservations)"
    
    USER : UUID id PK
    USER : string email UNIQUE
    USER : string encrypted_password
    USER : string role (member/staff/admin)
    USER : string status
    USER : timestamp created_at
    USER : timestamp last_sign_in_at
    
    PROFILE : UUID id PK FK->users
    PROFILE : string first_name
    PROFILE : string last_name
    PROFILE : string citizen_id UNIQUE
    PROFILE : string phone_number
    PROFILE : text address
    PROFILE : string line_id
    PROFILE : timestamp created_at
    PROFILE : timestamp updated_at
    
    ZONE : UUID id PK
    ZONE : string name
    ZONE : text description
    ZONE : varchar image_url
    ZONE : string status (open/closed)
    ZONE : decimal price
    ZONE : varchar open_time
    ZONE : varchar close_time
    ZONE : varchar model_url
    ZONE : varchar color
    ZONE : timestamp created_at
    ZONE : timestamp updated_at
    
    RIDE : UUID id PK
    RIDE : UUID zone_id FK
    RIDE : string name
    RIDE : text description
    RIDE : decimal extra_price
    RIDE : int capacity_per_round
    RIDE : varchar duration
    RIDE : string status (active/inactive)
    RIDE : varchar model_3d_url
    RIDE : timestamp created_at
    RIDE : timestamp updated_at
    
    RIDEROUND : UUID id PK
    RIDEROUND : UUID ride_id FK
    RIDEROUND : timestamp start_time
    RIDEROUND : timestamp end_time
    RIDEROUND : int reserved_seats (MUTEX)
    RIDEROUND : string status
    RIDEROUND : timestamp created_at
    RIDEROUND : timestamp updated_at
    
    TICKETTYPE : UUID id PK
    TICKETTYPE : string name
    TICKETTYPE : decimal price
    TICKETTYPE : int min_age
    TICKETTYPE : int max_age
    TICKETTYPE : timestamp created_at
    TICKETTYPE : timestamp updated_at
    
    BOOKING : UUID id PK
    BOOKING : UUID user_id FK
    BOOKING : string booking_no UNIQUE
    BOOKING : decimal total_amount
    BOOKING : string status
    BOOKING : string payment_method
    BOOKING : varchar payment_proof_url
    BOOKING : varchar qr_code_token
    BOOKING : date visit_date
    BOOKING : timestamp created_at
    BOOKING : timestamp updated_at
    
    BOOKINGITEM : UUID id PK
    BOOKINGITEM : UUID booking_id FK
    BOOKINGITEM : UUID ticket_type_id FK
    BOOKINGITEM : int quantity
    BOOKINGITEM : decimal unit_price
    BOOKINGITEM : timestamp created_at
    
    RIDERESERVATION : UUID id PK
    RIDERESERVATION : UUID booking_id FK
    RIDERESERVATION : UUID ride_round_id FK
    RIDERESERVATION : int seats
    RIDERESERVATION : string status
    RIDERESERVATION : timestamp created_at
    RIDERESERVATION : timestamp updated_at
    
    PAYMENT : UUID id PK
    PAYMENT : UUID booking_id FK
    PAYMENT : string transaction_id UNIQUE
    PAYMENT : decimal amount
    PAYMENT : string status
    PAYMENT : timestamp created_at
    
    TICKETSCAN : UUID id PK
    TICKETSCAN : UUID booking_id FK
    TICKETSCAN : UUID staff_id FK
    TICKETSCAN : string result
    TICKETSCAN : timestamp scanned_at
    
    OTPRECORD : UUID id PK
    OTPRECORD : UUID user_id FK
    OTPRECORD : string email
    OTPRECORD : string otp_hash
    OTPRECORD : string otp_ref UNIQUE
    OTPRECORD : int attempts
    OTPRECORD : timestamp expires_at
    OTPRECORD : timestamp created_at
```
