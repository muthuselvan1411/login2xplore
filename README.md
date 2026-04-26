# Student Enrollment Form using JsonPowerDB

## Description
This project is a web-based Student Enrollment Form that stores student records using a database-backed workflow. The form supports create, lookup, update, and reset actions based on the Roll No primary key.

The application follows the required form behavior:

- The form opens in an empty, disabled state except for the primary key field.
- Entering a new Roll No enables the Save and Reset buttons.
- Entering an existing Roll No loads the record and enables the Update and Reset buttons.
- Validation prevents empty fields from being stored.

## Benefits of using JsonPowerDB
JsonPowerDB is a fast, lightweight, and developer-friendly database that is useful for form-based applications.

- Simple and easy-to-use JSON document storage.
- Fast development for CRUD-style applications.
- No complex schema design is needed for small and medium projects.
- Good fit for web forms, prototypes, and academic micro-projects.
- Reduces boilerplate compared with traditional relational database workflows.

## Release History

| Version | Date | Changes |
| --- | --- | --- |
| 1.0.0 | 2026-04-26 | Initial release with Student Enrollment form, primary-key lookup, save, update, and reset flow. |

## Scope of Functionalities

- Add a new student record.
- Search a student record by Roll No.
- Update existing student details.
- Reset the form to the initial entry state.
- Validate all fields before save or update.

## Examples of Use

1. Enter a new Roll No that does not exist in the database.
2. Fill the remaining fields and click Save.
3. Enter the same Roll No again to load the existing record.
4. Modify any non-key field and click Update.
5. Click Reset to return to the initial empty form.

## Project Status
The project is complete for the requested micro-project flow and ready for GitHub upload.

## Sources

- [Mastering Markdown](https://guides.github.com/features/mastering-markdown/)
- [Readme Template Example](https://github.com/dbader/readme-template)
- [Electron Markdownify README Example](https://github.com/amitmerchant1990/electron-markdownify#readme)
- [JsonPowerDB README Example](https://github.com/BeAgarwal/JsonPowerDB#readme)

## Additional Information

- Topic chosen: Student Enrollment Form
- Primary key: Roll No.
- Input fields: Roll No, Full Name, Class, Birth Date, Address, Enrollment Date

## Run

1. Install dependencies: `npm install`
2. Start the server: `npm start`
3. Open `http://localhost:3000`

## Repository Upload
To upload this code to GitHub manually in NetBeans or by Git, create a Git repository in the project folder, add the remote `https://github.com/muthuselvan1411/login2xplore.git`, commit the files, and push the initial branch.
