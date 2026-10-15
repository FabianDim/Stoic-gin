"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.saveContact = void 0;
const database_singleton_1 = require("./database-singleton");
const saveContact = async (submission) => {
    const { error } = await (0, database_singleton_1.getDatabase)().from("contacts").insert({
        name: submission.name,
        email: submission.email,
        message: submission.comment,
        receive_promotions: submission.marketing,
    });
    if (error) {
        throw error;
    }
};
exports.saveContact = saveContact;
