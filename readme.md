# Moxie Take Home Assignment

Thank you for reviewing this take home! This was a fun exercise.

# Technologies Used

- TypeScript, node with express for routing.
- CORS, dotenv (env/config).
- Prisma ORM with Postgresql.

# Set Up Instructions

1. **Prerequisites**
   - **Node.js** (version compatible with the project; Node 18+)
   - **PostgreSQL** installed and running

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Environment variables**
   - Create a `.env` file in the project root.
   - **Required:** `DATABASE_URL` — PostgreSQL connection string (e.g. `postgresql://user:password@localhost:5432/moxie_db`).

4. **Database**
   - Create a PostgreSQL database (if it doesn't already exist):
     ```bash
     createdb moxie_db
     ```
   - Run Prisma migrations (creates tables in postgres from migrations):
     ```bash
     npx prisma migrate deploy
     ```
   - Alternatively you can run:
     ```bash
     npx prisma db push
     ```
   - Ensure the Prisma client is generated (migrate often does this; if not):
     ```bash
     npx prisma generate
     ```

5. **Run the app**
   - **Development:** `npm run dev` (nodemon + ts-node).
   - **Production:** `npm run build` then `npm start`.

## App structure

```
src/
├── app.ts
├── routes/
│   ├── index.ts
│   ├── medspas.ts         # Medspa + nested services/appointments
│   ├── appointments.ts    # Appointments CRUD
│   └── services.ts        # Service get/update
├── services/
│   ├── MedspaService/
│   ├── AppointmentService/
│   └── ServicesService/
├── middleware/
│   └── errorHandler.ts
├── utils/
│   ├── errors.ts          # Error classes
│   └── serviceValidation.ts
├── generated/
│   └── prisma/
prisma/
├── schema.prisma
└── migrations/
```

Routes handle HTTP and validation; services hold business logic and talk to the database via Prisma. The error-handler middleware turns thrown errors into JSON responses. In node apps I generally like to do one function per file in the service layer.

---

# API Examples

All examples assume the server is running on `http://localhost:3000`. Replace `{medspa_id}`, `{service_id}`, and `{appointment_id}` with actual IDs from your database.

**Schema:** CREATE TABLE statements live in `prisma/migrations/`. Run `npx prisma migrate deploy` (see Set Up Instructions) to apply them.

## Medspas

### Create a Medspa

```bash
curl -X POST http://localhost:3000/medspas \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Nate Medspa",
    "phoneNumber": "555-123-4567",
    "email": "nate@natesmedspa.com",
    "address": {
      "streetAddress1": "123 Main St",
      "streetAddress2": "Suite 100",
      "city": "Los Angeles",
      "state": "CA",
      "zipCode": "90019"
    }
  }'
```

## Services

### Create a Service

```bash
## add your medspa id in the path.
curl -X POST http://localhost:3000/medspas/{medspa_id}/services \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Facial Treatment",
    "description": "Deep cleansing facial with hydrating mask",
    "price": 15000,
    "duration": 60
  }'
## lets create another service
  curl -X POST http://localhost:3000/medspas/{medspa_id}/services \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Botox Injection",
    "description": "Botox injection",
    "price": 18000,
    "duration": 30
  }'
```

### Get a Service by ID

```bash
# add the service id you just created!
curl http://localhost:3000/services/{service_id}
```

### List All Services for a Medspa

```bash
# add that medspa id in there!
curl http://localhost:3000/medspas/{medspa_id}/services
```

### Update a Service

```bash
curl -X PATCH http://localhost:3000/services/{service_id} \
  -H "Content-Type: application/json" \
  -d '{
    "price": 17500,
    "duration": 75
  }'
```

## Appointments

### Create an Appointment

```bash
curl -X POST http://localhost:3000/medspas/{medspa_id}/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "startTime": "2026-02-15T14:00:00Z",
    "serviceIds": ["service-id-1", "service-id-2"]
  }'
```

### Get an Appointment by ID

```bash
curl http://localhost:3000/appointments/{appointment_id}
```

### Update Appointment Status

```bash
curl -X PATCH http://localhost:3000/appointments/{appointment_id} \
  -H "Content-Type: application/json" \
  -d '{
    "status": "COMPLETED"
  }'
```

**Note:** Valid status values are: `SCHEDULED`, `COMPLETED`, `CANCELLED`

### List All Appointments

```bash
curl http://localhost:3000/appointments
```

---

# AI usage

I used Cursor’s AI mainly as a rubber ducky and for code review: talking through schema design and having it review routes and services for bugs and consistency. For the service and route layer I mixed writing code myself with AI-generated implementations, then reviewed and adjusted everything before keeping it. I generally like to write a few functions myself first so the AI can pattern match on my preferred style. In the readme I used it to generate the curl requests and help with formatting.

# Assumptions

1. **Medspas** —Since Medspas are the parent concept in the requirements, I assumed we need a way to create/
   onboard medspas so I created a POST /medspas.

2. **Who uses the API** — I assume this API supports a front end such as a CRM. Some routes make sense for a
   developer API but product-wise I saw this as the backend component of a full stack feature.

3. **Appointment lifecycle** — Appointments require at least one service in order to be created. I also assume aggregating appointment data is an important way for a medspa to know how much money they made! I am assuming that status is the only item we update on an appointment and that reschedules are out of scope.

4. **Time** — I assumed `startTime` on appointments is in UTC and will be sent as such (no timezone conversion).

5. **Appointment–service relationship** — Since an appointment can have many services, so I modeled it as
   many-to-many via an `AppointmentService` join table. We can query services per appointment and what
   appointments have what services.

# Trade offs

1. **Denormalizing `total_price` and `total_duration` on Appointments.**  
   The tradeoff I thought about the most was whether to denormalize these fields. I ultimately decided to store them on the appointment instead of deriving them by joining services and summing. In general, I prefer the database to be as normalized as possible, but I think it made sense not to here for a few reasons.
   - **If we didn’t denormalize**, listing appointments with totals would require a join and aggregation every time:

     ```sql
     SELECT
       a.id,
       a.medspa_id,
       a.start_time,
       a.status,
       SUM(s.duration) AS total_duration,
       SUM(s.price)    AS total_price
     FROM appointments a
     LEFT JOIN appointment_services AS rel ON a.id = rel.appointment_id
     LEFT JOIN services s ON rel.service_id = s.id
     GROUP BY a.id, a.medspa_id, a.start_time, a.status
     ORDER BY a.start_time DESC;
     ```

     In a CRM where we list and filter many appointments, that join and `GROUP BY` get harder to optimize. Having `total_price` and `total_duration` on the appointment keeps the query faster and simpler.

   - **Historical data:** I assumed appointment history matters! If we derived totals only from current service prices and then updated a service, we'd lose historical pricing for past appointments.

   **Cost:** We have to keep these fields in sync in application code. In `ServiceService.updateService()`, when price or duration changes, we recalculate `total_price` and `total_duration` for all **scheduled** appointments that include that service; past appointments are left unchanged.

2. **Input validation in the route layer.**  
   I kept most validation (required fields, enum values) in the route handlers. I think it's a good place to start for this size app; at scale I’d consider moving validations into shared helpers or a schema layer like Zod.

3. **Error-handling middleware.**  
   I added a central `errorHandler` middleware so every route can `next(err)` and we handle Prisma vs. custom errors in one place. With this setup, we need to ensure real error details are passed through (e.g. for logging in Sentry) rather than only the sanitized response. I kept the balance simple here, but would formalize the logging strategy with more time.

# Scope decisions

1. **Auth.**  
   Right now anyone can hit any endpoint. We’d want authentication and authorization, with roles and permissions so a medspa can only CRUD their own services and appointments, and only developers/superusers can list all appointments across medspas. There’s a lot to design here, so I left it out of scope.

2. **Pagination and filtering.**  
    `GET /appointments` and `GET /medspas/:id/services` return everything. In production we’d add pagination
   (limit/offset) and filtering. Left out of scope for this exercise.

3. **Appointment rescheduling.**  
   PATCH only updates status, not `startTime` or services. Rescheduling is a realistic product feature but I treated it as out of scope.

4. **Tests.**  
   No unit or integration tests. These paths are core business logic and we’d want tests. I left them out of scope for time.

5. **Rate limiting.**  
   No rate limiting on the routes. We’d want it in production; left out of scope.

# Scope change response

A PM pings you late in the build:

> "Can we add a `customer_notes` field to appointments so customers can leave special instructions?"

**Response**

**Communication.**  
In my implementation this shouldn't be too hard! First thing I would do is gather requirements.

- Would customer notes be in plain text, rich text, or html?
- Will our front end require customer notes to be filled on booking or can this be left blank?

I'd reply to the PM that we can do it, ask these questions, and give a rough estimate once we're aligned.

**What I'd change in the implementation.**  
Once I had the requirements I would:

- Add `customer_notes` to the Appointments table (nullable, max length 1000) and run a migration so existing appointments stay valid.
- Update the routes and service layer so appointment creation accepts `customer_notes` and GET responses include it.
- If we support editing appointments (PATCH), include `customer_notes` there too so notes can be updated after booking.
- On the front end, update the booking flow to collect and send customer notes.

**Thanks for reviewing!**
