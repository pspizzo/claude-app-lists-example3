# Prompts used in Claude Code

## Create the back-end code

    Create a REST API that has the following features:
    * You can create, view, and delete lists
    * For each list, you can view the list contents, add new items to the list, remove items from the list, and reorder the list items
    * The application will be deployed to a server running PHP and Apache
    * The list and list items will be stored in a MySQL database
    * Put all of the PHP code into a new folder of this project, named "server"
    * Put any database schemas and SQL statements into a new folder of this project, named "database"


## Refactor the file location of the back-end source code

    Move the code in /server to a subfolder, named /server/api. Keep all the functionality the same, and keep the current REST APIs at the same URL paths, which all start with /api. I just want the actual source code to move to the /server/api folder, with the assumption that eventually the /server/api folder will be deployed to a server at the /api folder of the HTML root directory


## Create the front-end code

    Create a web front-end that will use the REST API that we created in /server.
    * A user can create, view, and delete lists
    * For each list, a user can view the list contents, add new items to the list, remove items from the list, and reorder the list items
    * Put source files in a new "src" folder
    * Use npm to manage any JavaScript dependencies needed for building/bundling
    * Provide a bundler to convert the source files (JavaScript, SASS, HTML) to minified files in the output folder
    * The output folder should be "dist", a new folder
    * When bundling, copy all files from /server/ to the /dist folder, too. For example, the /server/api/index.php file should be copied to /dist/api/index.php


