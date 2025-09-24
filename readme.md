Here's the `README.md` content, carefully crafted to reflect the exact implementation details of your provided `scheduling-app.js` and `db.js`, along with your specific requirements and assumptions.

---

# DRB Internship - Route Scheduling System API

This project implements a RESTful API for a Route Scheduling System using Node.js and Express. It addresses the requirements of the DRB Internship backend task, demonstrating API design, business logic, and application structure.

## Table of Contents

-   [Features Implemented](#features-implemented)
-   [Assumptions Made](#assumptions-made)
-   [Setup Instructions](#setup-instructions)
-   [API Endpoints](#api-endpoints)
    -   [Drivers](#drivers)
    -   [Routes](#routes)
    -   [Schedule](#schedule)
    -   [Manage Driver Availability](#manage-driver-availability)
    -   [Driver History (Bonus)](#driver-history-bonus)
    -   [All History Records](#all-history-records)
-   [Technologies Used](#technologies-used)
-   [Future Enhancements](#future-enhancements)

## Features Implemented

All core requirements of the task have been implemented, along with the bonus feature for driver-specific history, and an additional endpoint to view all history records.

1.  **Add New Route**: Endpoint to register new routes with `startLocation`, `endLocation`, `distance`, and `estimatedTime`.
2.  **Add New Driver**: Endpoint to register new drivers with `name`, `licenseType`, and `availability` status.
3.  **Route Scheduling Logic**:
    *   Assigns routes to available drivers.
    *   Ensures each driver handles only one active route per scheduling run.
    *   Prioritizes drivers with `availability = true`.
    *   Marks routes as "unassigned" in the response if no suitable drivers are available.
    *   Records assignments in a `history` table.
    *   Updates driver `availability` to `false` (unavailable) after assignment.
4.  **Driver History (Bonus)**: An endpoint to retrieve all past routes assigned to a specific driver.
5.  **All History Records**: An endpoint to retrieve all historical driver-route assignments.

## Assumptions Made

During the development, the following key assumptions were made:

*   **Driver Availability Management**: It is assumed that drivers need to be manually "freed" after completing a route to become available for new assignments. An endpoint (`PUT /api/drivers/:id`) has been created for this purpose, setting a driver's `availability` status back to `true`. This simulates the completion of a route.
*   **Data Storage**: SQLite is used as the database. The `db.js` file handles the creation of `drivers`, `routes`, and `history` tables, and populates them with initial sample data if they are empty on application start. Data is persistent across server restarts.
*   **`GET /api/schedule` Response Format**: The scheduling endpoint returns an array of descriptive strings detailing assignments or unassigned routes, rather than structured JSON objects.
*   **Route Status**: The `routes` table currently does not have a `status` field (e.g., 'pending', 'assigned', 'completed'). The scheduling logic relies on driver `availability` and the `history` table to track assignments.

## Setup Instructions

Getting the application up and running is straightforward:

1.  **Clone the repository:**
    ```bash
    git clone <your-repository-link-here>
    cd <your-repository-name>
    ```
2.  **Install dependencies:**
    This project uses Express.js and sqlite3. All necessary packages can be installed using npm:
    ```bash
    npm install
    ```
3.  **Run the application:**
    Start the Node.js server:
    ```bash
    node scheduling-app.js
    ```
    The API will be available at `http://localhost:3000`. A `mydatabase.sqlite` file will be created in the project root if it doesn't exist, and initial data will be seeded.

## API Endpoints

All endpoints are prefixed with `/api`.

### Drivers

#### `POST /api/drivers`

*   **Description**: Adds a new driver to the system.
*   **Request Body**:
    ```json
    {
        "name": "John Doe",
        "licenseType": "Class A",
        "availability": true
    }
    ```
    *(Note: `availability` must be a boolean. If `false`, the current validation logic will incorrectly return a 400 error. It's best to provide `true` initially.)*
*   **Response**:
    ```json
    {
        "id": 1,
        "name": "John Doe",
        "licenseType": "Class A",
        "availability": true
    }
    ```

#### `GET /api/drivers`

*   **Description**: Retrieves a list of all registered drivers.
*   **Response**:
    ```json
    [
        {
            "id": 1,
            "name": "Mohamed",
            "licenseType": "first level",
            "availability": true
        },
        {
            "id": 2,
            "name": "Amed",
            "licenseType": "second level",
            "availability": false
        }
    ]
    ```

### Routes

#### `POST /api/routes`

*   **Description**: Adds a new route to the system.
*   **Request Body**:
    ```json
    {
        "startLocation": "Origin City",
        "endLocation": "Destination City",
        "distance": 150.5,
        "estimatedTime": 90
    }
    ```
    *(Note: `distance` and `estimatedTime` are expected as numbers.)*
*   **Response**:
    ```json
    {
        "id": 1,
        "startLocation": "Origin City",
        "endLocation": "Destination City",
        "distance": 150.5,
        "estimatedTime": 90
    }
    ```

#### `GET /api/routes`

*   **Description**: Retrieves a list of all registered routes.
*   **Response**:
    ```json
    [
        {
            "id": 1,
            "startLocation": "Misr ElGedida",
            "endLocation": "EL Zamalek",
            "distance": 30,
            "estimatedTime": 30
        },
        {
            "id": 2,
            "startLocation": "Maadi",
            "endLocation": "6th of October",
            "distance": 40,
            "estimatedTime": 40
        }
    ]
    ```

### Schedule

#### `GET /api/schedule`

*   **Description**: Triggers the route assignment process. Iterates through all routes and assigns them to available drivers. Drivers become unavailable after assignment. Returns a list of descriptive strings for each assignment or unassigned route.
*   **Response**:
    ```json
    [
        "Driver 1 has been assigned to route 1 from Misr ElGedida to EL Zamalek",
        "Driver 2 has been assigned to route 2 from Maadi to 6th of October",
        "route 3 is unassigned due to the lack of available drivers"
    ]
    ```
    Or, if no drivers are available:
    ```json
    {
        "message": "No drivers are available at the moment"
    }
    ```

### Manage Driver Availability

#### `PUT /api/drivers/:id`

*   **Description**: Makes a driver available again after they have presumably completed their assigned route. This endpoint does not require a request body.
*   **Parameters**: `id` (number) - The ID of the driver to make available.
*   **Response**:
    ```json
    {
        "message": "Driver 1 is now available"
    }
    ```

### Driver History (Bonus)

#### `GET /api/drivers/:id/history`

*   **Description**: Returns all past routes that have been assigned to a specific driver.
*   **Parameters**: `id` (number) - The ID of the driver.
*   **Response**:
    ```json
    [
        {
            "id": 1,
            "driver_id": 1,
            "route_id": 1,
            "assignmentDate": "2023-10-27 10:00:00"
        },
        {
            "id": 3,
            "driver_id": 1,
            "route_id": 3,
            "assignmentDate": "2023-10-28 14:30:00"
        }
    ]
    ```
    If the driver has no history, an empty array `[]` is returned.

### All History Records

#### `GET /api/history`

*   **Description**: Returns a list of all historical driver-route assignments recorded in the system.
*   **Response**:
    ```json
    [
        {
            "id": 1,
            "driver_id": 1,
            "route_id": 1,
            "assignmentDate": "2023-10-27 10:00:00"
        },
        {
            "id": 2,
            "driver_id": 2,
            "route_id": 2,
            "assignmentDate": "2023-10-27 10:00:00"
        }
    ]
    ```

## Technologies Used

*   **Node.js**: JavaScript runtime environment.
*   **Express.js**: Fast, unopinionated, minimalist web framework for Node.js.
*   **SQLite3**: Lightweight, file-based relational database.

## Future Enhancements

While the core requirements are met, there are several areas for potential future improvements:

*   **Structured `GET /api/schedule` Response**: Change the response of `/api/schedule` to return structured JSON objects instead of descriptive strings, providing more programmatic access to assignment details.
*   **Route Status Management**: Implement a `status` field in the `routes` table (e.g., 'pending', 'assigned', 'completed') and update it accordingly throughout the scheduling and availability management processes.
*   **Improved Input Validation**: Enhance validation for incoming request payloads. For example, in `POST /api/drivers`, ensure `availability` is a boolean and handle `false` values correctly.
*   **Consistent Error Handling**: Ensure all error responses use appropriate HTTP status codes (e.g., `400 Bad Request` for client-side errors instead of `500 Internal Server Error`).
*   **Bug Fix: Duplicate `res.json()`**: The `GET /api/drivers` endpoint currently calls `res.json(drivers)` twice, which is a bug and will cause an error. This needs to be fixed.
*   **Advanced Scheduling Logic**: Explore more sophisticated algorithms for route assignment, such as considering driver location, route priorities, or supporting multiple route assignments for a single driver (if business rules change).
*   **API Documentation**: Use tools like Swagger/OpenAPI to generate interactive API documentation.
*   **Authentication/Authorization**: Secure API endpoints for restricted access.
*   **Automatic Driver Availability**: Implement logic to automatically free up drivers after a certain `estimatedTime` or through a more robust "route completion" mechanism, rather than manual `PUT` requests.
*   **Pagination**: Implement pagination for `GET /routes` and `GET /drivers` to handle a large number of records efficiently.

---