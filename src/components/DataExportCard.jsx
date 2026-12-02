import {useState} from "react";
import {Link} from "react-router-dom";
import toast from "react-hot-toast";
import {Download} from "lucide-react";
import {Card, CardHeader} from "./Card.jsx";
import Button from "./Button.jsx";
import axiosConfig from "../util/axiosConfig.jsx";
import {API_ENDPOINTS} from "../util/apiEndpoints.js";
import {getBlobErrorMessage, saveBlob} from "../util/download.js";

// Downloads everything the user has stored as a ZIP (JSON + CSV)
const DataExportCard = () => {
    const [exporting, setExporting] = useState(false);

    const handleExport = async () => {
        setExporting(true);
        try {
            // A big download must not trigger the "waking up the server" notice
            const response = await axiosConfig.get(API_ENDPOINTS.EXPORT_DATA, {
                responseType: "blob",
                skipSlowNotice: true,
            });

            const today = new Date().toISOString().slice(0, 10);
            saveBlob(response.data, `fintrack-export-${today}.zip`);
            toast.success("Your data export is ready");
        } catch (error) {
            console.error("Failed to export data", error);
            toast.error(await getBlobErrorMessage(error, "Failed to export your data. Please try again."));
        } finally {
            setExporting(false);
        }
    };

    return (
        <Card>
            <CardHeader
                title="Your data"
                subtitle="Download a copy of your profile, categories, incomes and expenses."
            />

            <p className="mt-4 text-sm text-gray-600">
                You get a ZIP file with one JSON file (everything) and two CSV files (incomes and expenses) that open in
                Excel. Your password is never included.
            </p>

            <div className="mt-5 flex flex-col gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <Link to="/privacy" className="text-sm font-medium text-blue-600 hover:text-blue-700">
                    How we handle your data
                </Link>
                <Button icon={Download} loading={exporting} loadingText="Preparing..." onClick={handleExport}>
                    Download my data
                </Button>
            </div>
        </Card>
    );
};

export default DataExportCard;