import express from "express";
import { CorsOptions } from "cors";
import { config } from "dotenv";
config();
import "./lib/config/db";
import initServer from "./server";

const options: CorsOptions = {
    origin: "*",
    credentials: true,
    optionsSuccessStatus: 200,
};

const app = express();

const server = initServer({
    app,
    corsOptions: options,
});

server.listen(process.env.SERVER_PORT || 4000, () => {
    console.log(
        "Server is running at http://localhost:" +
            (process.env.SERVER_PORT || 4000)
    );
});
