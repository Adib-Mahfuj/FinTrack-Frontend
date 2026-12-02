import {getErrorMessage} from "./errorMessage.js";

// Saves a Blob as a file through a temporary link
export const saveBlob = (blob, fileName) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
};

// Errors of blob requests carry their JSON body as a Blob; read the message out of it
export const getBlobErrorMessage = async (error, fallback) => {
    const data = error?.response?.data;

    if (data instanceof Blob) {
        try {
            const parsed = JSON.parse(await data.text());
            if (parsed?.message) return parsed.message;
        } catch {
            // Not JSON: the generic message below is used
        }
    }

    return getErrorMessage(error, fallback);
};