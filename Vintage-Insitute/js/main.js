
/* =========================================
   VANTAGE INSTITUTE
   INTERNAL SYSTEM v1.04
   ========================================= */

const modal = document.getElementById("terminal-modal");
const terminalInput = document.getElementById("terminal-input");
const terminalOutput = document.getElementById("terminal-output");
const terminalScreen = document.getElementById("terminal-screen");

const openButtons = [
    document.getElementById("terminal-open"),
    document.getElementById("terminal-open-sidebar")
];

const closeButton = document.getElementById("terminal-close");
const terminalForm = document.getElementById("terminal-form");


/* =========================================
   SESSION DATA
   ========================================= */

let currentUser = null;
let currentDirectory = "/PUBLIC";
let terminalLogs = JSON.parse(
    localStorage.getItem("vantage_terminal_logs") || "[]"
);

function recordLog(type, detail) {
    const timestamp = new Date().toLocaleString("en-GB");

    const entry = {
        timestamp: timestamp,
        type: type,
        detail: detail
    };

    terminalLogs.push(entry);

    // Mantiene al massimo 200 registrazioni
    if (terminalLogs.length > 200) {
        terminalLogs.shift();
    }

    localStorage.setItem(
        "vantage_terminal_logs",
        JSON.stringify(terminalLogs)
    );
}


/* =========================================
   VIRTUAL FILE SYSTEM
   ========================================= */

const fileSystem = {

    "/PUBLIC": {
        directories: ["RESEARCH", "PUBLICATIONS"],
        files: {}
    },

    "/PUBLIC/RESEARCH": {
        directories: [],
        files: {
            "MEMORY_STUDIES.TXT": `
VANTAGE INSTITUTE
RESEARCH DEPARTMENT

REFERENCE: VI-98-014

SUBJECT: HUMAN MEMORY RETENTION

This research investigates the mechanisms
responsible for memory formation and retention.

Research status: COMPLETED.
Publication year: 1998.
            `
        }
    },

    "/PUBLIC/PUBLICATIONS": {
        directories: [],
        files: {
            "ANNUAL_REPORT.TXT": `
VANTAGE INSTITUTE
ANNUAL REPORT - 1998

The institute continues its research
into cognitive science and human perception.

All departments report normal activity.

END OF DOCUMENT.
            `
        }
    },

    "/INTERNAL": {
        directories: ["PERSONNEL", "PROJECTS"],
        files: {}
    },

    "/INTERNAL/PERSONNEL": {
        directories: [],
        files: {
            "DIRECTOR.TXT": `
VANTAGE INSTITUTE
INTERNAL PERSONNEL RECORD

NAME: ELIAS VOSS
POSITION: RESEARCH DIRECTOR
DEPARTMENT: COGNITIVE RESEARCH

STATUS: ACTIVE

LAST UPDATE: 12/10/1998
            `
        }
    },

    "/INTERNAL/PROJECTS": {
        directories: [],
        files: {
            "PROJECT_INDEX.TXT": `
INTERNAL PROJECT DIRECTORY

PROJECT LIST:

VI-01: MEMORY RETENTION
VI-02: PERCEPTUAL STUDIES
VI-03: COGNITIVE OBSERVATION

ADDITIONAL RECORDS: RESTRICTED
            `
        }
    },

        "/INTERNAL/PROJECTS/ARCHIVE": {
        directories: [],
        files: {
            "SESSION_00.LOG": `
VANTAGE INSTITUTE
RESEARCH DEPARTMENT

CLASSIFICATION: RESTRICTED
REFERENCE: VI-98-000
DATE: 14/11/1998

PROJECT: NULL
SUBJECT DESIGNATION: 00

EXPERIMENTAL STATUS: COMPLETED

SUBJECT_00 is not registered as
a biological participant.

The subject exists exclusively
within reconstructed memory patterns.

Multiple participants have independently
reported memories involving SUBJECT_00.

No original source for these memories
has been identified.

RESEARCH CONCLUSION:

The subject may be considered
a successful artificial identity.

END OF FILE.
            `
        }
    }


};


/* =========================================
   TERMINAL OUTPUT
   ========================================= */

function printLine(message = "", type = "") {

    const line = document.createElement("p");

    line.textContent = message;

    if (type) {
        line.classList.add(type);
    }

    terminalOutput.appendChild(line);

    terminalScreen.scrollTop = terminalScreen.scrollHeight;

}


function printDocument(content) {

    content.trim().split("\n").forEach(line => {
        printLine(line);
    });

}


function clearTerminal() {

    terminalOutput.innerHTML = "";

}


/* =========================================
   DIRECTORY HELPERS
   ========================================= */

function getDirectory(path) {

    return fileSystem[path] || null;

}


function normalizePath(path) {

    const parts = path.split("/").filter(Boolean);
    const result = [];

    for (const part of parts) {

        if (part === "..") {
            result.pop();
        } else if (part !== ".") {
            result.push(part.toUpperCase());
        }

    }

    return "/" + result.join("/");

}


function hasAccess(path) {

    if (path === "/PUBLIC" || path.startsWith("/PUBLIC/")) {
        return true;
    }

    return currentUser === "RESEARCHER";
}


/* =========================================
   TERMINAL SESSION
   ========================================= */

function openTerminal() {

    modal.classList.remove("hidden");

    setTimeout(() => terminalInput.focus(), 100);

}


function closeTerminal() {

    modal.classList.add("hidden");

}


openButtons.forEach(button => {

    if (button) {
        button.addEventListener("click", openTerminal);
    }

});


closeButton.addEventListener("click", closeTerminal);


document.addEventListener("keydown", event => {

    if (event.key === "Escape") {
        closeTerminal();
    }

});


/* =========================================
   COMMAND EXECUTION
   ========================================= */

function executeCommand(rawCommand) {

    if (rawCommand.trim() !== "") {
    recordLog("COMMAND", rawCommand);
}

    const input = rawCommand.trim();

    if (!input) return;

    printLine("VANTAGE> " + input, "system");

    const args = input.split(/\s+/);
    const command = args[0].toLowerCase();
    const parameters = args.slice(1);


    switch (command) {


        /* HELP */

        case "help":

            printLine("");
            printLine("AVAILABLE COMMANDS:");

            printLine("HELP                  Command list");
            printLine("LOGIN                 Authenticate user");
            printLine("LOGOUT                End session");
            printLine("WHOAMI                Current user");
            printLine("DIR                   List directories");
            printLine("CD <directory>        Change directory");
            printLine("LS                    List current directory");
            printLine("CAT <filename>        Read document");
            printLine("RECOVER <reference>   Recover restricted record");
            printLine("SEARCH <keyword>      Search accessible files");
            printLine("STATUS                System information");
            printLine("CLEAR                 Clear screen");

            break;

        /* RECOVER */

        case "recover":

            if (parameters.length !== 1) {

                printLine("SYNTAX: RECOVER <REFERENCE>", "warning");
                break;

            }

            const reference = parameters[0].toUpperCase();

            if (reference !== "VI-98-000") {

                printLine("RECORD NOT FOUND.", "error");
                break;

            }

            const archivePath = "/INTERNAL/PROJECTS/ARCHIVE";
            const archiveFile = fileSystem[archivePath].files["SESSION_00.LOG"];

            recordLog("FILE RECOVERED", "SESSION_00.LOG");

            printLine("SEARCHING ARCHIVE...", "system");
            printLine("RECORD FOUND.");
            printLine("RECOVERING SESSION_00.LOG...");
            printLine("");
            printDocument(archiveFile);
            printLine("");
            printLine("RECOVERY COMPLETED.");

            break;

        /* LOGIN */

        case "login":

            if (currentUser) {

                printLine("A USER IS ALREADY AUTHENTICATED.", "warning");
                break;

            }

            if (parameters.length !== 2) {

                printLine("LOGIN SYNTAX: LOGIN <USERNAME> <PASSWORD>", "warning");
                break;

            }

            const username = parameters[0].toLowerCase();
            const password = parameters[1];

            // Temporary demonstration credentials.
            // Replace these when building the actual ARG.

            if (username === "researcher" && password === "vantage98") {

                currentUser = "RESEARCHER";

                recordLog("LOGIN", currentUser);

                printLine("AUTHENTICATION SUCCESSFUL.", "system");
                printLine("WELCOME, RESEARCHER.");
                printLine("INTERNAL ACCESS ENABLED.");

            } else {

                printLine("AUTHENTICATION FAILED.", "error");
                printLine("INVALID CREDENTIALS.");

            }

            break;


        /* LOGOUT */

        case "logout":

            if (!currentUser) {

                printLine("NO ACTIVE SESSION.", "warning");
                break;

            }

            recordLog("LOGOUT", currentUser);

            currentUser = null;
            currentDirectory = "/PUBLIC";

            printLine("SESSION TERMINATED.");
            printLine("RETURNING TO PUBLIC ACCESS.");

            break;


        /* WHOAMI */

        case "whoami":

            printLine(
                currentUser || "GUEST - PUBLIC ACCESS",
                "system"
            );

            break;


        /* STATUS */

        case "status":

            printLine("SYSTEM STATUS:");
            printLine("MAIN SYSTEM: OPERATIONAL");
            printLine("DATABASE: AVAILABLE");
            printLine("PUBLIC ARCHIVE: ONLINE");
            printLine(
                "INTERNAL ARCHIVE: " +
                (currentUser ? "AVAILABLE" : "RESTRICTED")
            );

            break;


        /* DIR */

        case "dir":

            if (!hasAccess(currentDirectory)) {

                printLine("ACCESS DENIED.", "error");
                break;

            }

            printLine("CURRENT DIRECTORY: " + currentDirectory);

            getDirectory(currentDirectory).directories.forEach(dir => {
                printLine("[DIR] " + dir);
            });

            getDirectory(currentDirectory).files &&
            Object.keys(getDirectory(currentDirectory).files).forEach(file => {
                printLine("[FILE] " + file);
            });

            break;


        /* LS */

        case "ls":

            if (!hasAccess(currentDirectory)) {

                printLine("ACCESS DENIED.", "error");
                break;

            }

            const current = getDirectory(currentDirectory);

            current.directories.forEach(dir => {
                printLine("[DIR] " + dir);
            });

            Object.keys(current.files).forEach(file => {
                printLine("[FILE] " + file);
            });

            break;


        /* CD */

        case "cd":

            if (!parameters.length) {

                printLine("SYNTAX: CD <DIRECTORY>", "warning");
                break;

            }

            let destination;

            if (parameters[0] === "..") {

                destination = normalizePath(
                    currentDirectory.split("/").slice(0, -1).join("/")
                );

            } else if (parameters[0].startsWith("/")) {

                destination = normalizePath(parameters[0]);

            } else {

                destination = normalizePath(
                    currentDirectory + "/" + parameters[0]
                );

            }

            if (!getDirectory(destination)) {

                printLine("DIRECTORY NOT FOUND.", "error");
                break;

            }

            if (!hasAccess(destination)) {

                recordLog("ACCESS DENIED", destination);

                printLine("ACCESS DENIED.", "error");
                printLine("AUTHORIZATION REQUIRED.", "warning");
                break;
                
        
            }

            currentDirectory = destination;

            printLine("DIRECTORY CHANGED: " + currentDirectory);

            break;


        /* CAT */

        case "cat":

            if (!parameters.length) {

                printLine("SYNTAX: CAT <FILENAME>", "warning");
                break;

            }

            const filename = parameters.join(" ").toUpperCase();

            const directory = getDirectory(currentDirectory);

            if (!directory.files[filename]) {

                printLine("FILE NOT FOUND.", "error");
                break;

            }

            recordLog("FILE OPENED", currentDirectory + "/" + filename);

            printLine("");
            printDocument(directory.files[filename]);
            printLine("");
            printLine("END OF FILE.");

            break;


        /* SEARCH */

        case "search":

            if (!parameters.length) {

                printLine("SYNTAX: SEARCH <KEYWORD>", "warning");
                break;

            }

            const keyword = parameters.join(" ").toLowerCase();

            let found = false;

            Object.entries(fileSystem).forEach(([path, data]) => {

                if (!hasAccess(path)) return;

                Object.entries(data.files).forEach(([name, content]) => {

                    if (
                        name.toLowerCase().includes(keyword) ||
                        content.toLowerCase().includes(keyword)
                    ) {

                        printLine("[FOUND] " + path + "/" + name);
                        found = true;

                    }

                });

            });

            if (!found) {
                printLine("NO MATCHING DOCUMENTS FOUND.");
            }

            break;


        /* CLEAR */

        case "clear":

            clearTerminal();
            break;


        /* UNKNOWN */
case "log":
    printLine("VANTAGE SESSION LOG");
    printLine("------------------------------");

    if (terminalLogs.length === 0) {
        printLine("NO LOG ENTRIES FOUND.");
    } else {
        terminalLogs.forEach(entry => {
            printLine(
                `[${entry.timestamp}] ${entry.type}: ${entry.detail}`
            );
        });
    }

    break;
        default:

            printLine("UNKNOWN COMMAND.", "error");
            printLine("ENTER HELP FOR AVAILABLE COMMANDS.");
        
        

    }

}


/* =========================================
   INPUT
   ========================================= */

terminalForm.addEventListener("submit", event => {

    event.preventDefault();

    const command = terminalInput.value;

    terminalInput.value = "";

    executeCommand(command);

});


terminalScreen.addEventListener("click", () => {
    terminalInput.focus();
});
