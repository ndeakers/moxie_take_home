# API Examples

All examples assume the server is running on `http://localhost:3000`. Replace `{medspa_id}`, `{service_id}`, and `{appointment_id}` with actual IDs from your database.

## Medspas

### Create a Medspa

```bash
curl -X POST http://localhost:3000/medspas \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Nate's Medspa",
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

### List All Appointments

```bash
curl http://localhost:3000/appointments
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

---

# Decisions and Trade offs:

1. Denormalizing the total_duration and total_price. This allows us to read these faster without joining and summing. This comes with trade offs! We need to manage this field in our application code to make sure these don't get out of sync. I think this is a reasonable trade off as appointments are likely to be read frequently and in a crm setting where we are viewing many appointments for a given medspa the join could slow the query down.
2. setting status as an enum. These are unlikely to change and enum > text for that column.
3. AppointmentService table. To achieve a many to many relationship on appointment to services I added a join table. Services are general services that could be done at multiple medspas and each medspa will have many appointments.
