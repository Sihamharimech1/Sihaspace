# Subjects Management Backend

This project is a Node.js and Express backend application designed to manage subjects and their associated folders for lessons. It utilizes MongoDB for data storage and follows the MVC (Model-View-Controller) pattern.

## Project Structure

```
subjects-backend
├── src
│   ├── app.js                  # Initializes the Express application and sets up middleware
│   ├── config
│   │   └── database.js         # MongoDB connection configuration
│   ├── controllers
│   │   ├── subjectController.js # Handles requests related to subjects
│   │   └── folderController.js  # Manages folders within subjects
│   ├── models
│   │   ├── Subject.js          # Mongoose model for subjects
│   │   └── Folder.js           # Mongoose model for folders
│   ├── routes
│   │   ├── subjects.js         # Routes for subject-related operations
│   │   └── folders.js          # Routes for folder-related operations
│   ├── middleware
│   │   └── auth.js             # Authentication middleware
│   └── utils
│       └── validation.js       # Utility functions for data validation
├── package.json                # Project dependencies and scripts
├── .env                        # Environment variables
├── server.js                   # Entry point of the application
└── README.md                   # Project documentation
```

## Getting Started

### Prerequisites

- Node.js
- MongoDB

### Installation

1. Clone the repository:
   ```
   git clone <repository-url>
   ```

2. Navigate to the project directory:
   ```
   cd subjects-backend
   ```

3. Install the dependencies:
   ```
   npm install
   ```

4. Create a `.env` file in the root directory and add your MongoDB connection string:
   ```
   MONGODB_URI=<your-mongodb-connection-string>
   ```

### Running the Application

To start the server, run:
```
npm start
```

The server will be running on `http://localhost:3000`.

### API Endpoints

- **Subjects**
  - `GET /api/subjects` - Retrieve all subjects
  - `POST /api/subjects` - Create a new subject
  - `PUT /api/subjects/:id` - Update a subject
  - `DELETE /api/subjects/:id` - Delete a subject

- **Folders**
  - `GET /api/folders/:subjectId` - Retrieve folders for a specific subject
  - `POST /api/folders` - Create a new folder within a subject

### Contributing

Contributions are welcome! Please open an issue or submit a pull request for any improvements or features.

### License

This project is licensed under the MIT License.