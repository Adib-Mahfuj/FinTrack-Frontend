import {useContext, useState} from "react";
import {useNavigate} from "react-router-dom";
import toast from "react-hot-toast";
import {TriangleAlert} from "lucide-react";
import {Card, CardHeader} from "./Card.jsx";
import Button from "./Button.jsx";
import Input from "./input.jsx";
import Modal from "./Modal.jsx";
import {AppContext} from "../context/AppContext.jsx";
import axiosConfig from "../util/axiosConfig.jsx";
import {API_ENDPOINTS} from "../util/apiEndpoints.js";
import {getErrorMessage} from "../util/errorMessage.js";

// Permanent account deletion, confirmed with the password
const DeleteAccountCard = () => {
    const {clearUser} = useContext(AppContext);
    const navigate = useNavigate();

    const [isOpen, setIsOpen] = useState(false);
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [deleting, setDeleting] = useState(false);

    const handleClose = () => {
        if (deleting) return;
        setIsOpen(false);
        setPassword("");
        setError("");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!password) {
            setError("Enter your password to confirm");
            return;
        }

        setDeleting(true);
        setError("");
        try {
            await axiosConfig.post(API_ENDPOINTS.DELETE_ACCOUNT, {password});

            // The account is gone, so the session ends here
            localStorage.clear();
            clearUser();
            navigate("/", {replace: true});
            toast.success("Your account and data have been deleted");
        } catch (err) {
            console.error("Failed to delete account", err);
            setError(getErrorMessage(err, "Failed to delete your account. Please try again."));
            setDeleting(false);
        }
    };

    return (
        <>
            <Card>
                <CardHeader
                    title="Delete account"
                    subtitle="Permanently delete your account and everything stored in it."
                />

                <div className="mt-5 flex justify-end border-t border-gray-100 pt-5">
                    <Button variant="danger" onClick={() => setIsOpen(true)}>
                        Delete account
                    </Button>
                </div>
            </Card>

            <Modal isOpen={isOpen} onClose={handleClose} title="Delete your account?">
                <form onSubmit={handleSubmit} noValidate>
                    <div className="mb-4 flex gap-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                        <TriangleAlert size={18} className="mt-0.5 shrink-0"/>
                        <p>
                            This permanently deletes your profile, categories, incomes and expenses. It cannot be undone.
                            Download your data first if you want to keep a copy.
                        </p>
                    </div>

                    <Input
                        value={password}
                        onChange={({target}) => {
                            setPassword(target.value);
                            setError("");
                        }}
                        label="Confirm with your password"
                        type="password"
                        autoComplete="current-password"
                        autoFocus
                        error={error}
                    />

                    <div className="mt-2 flex justify-end gap-3">
                        <Button variant="secondary" onClick={handleClose} disabled={deleting}>
                            Cancel
                        </Button>
                        <Button type="submit" variant="danger" loading={deleting} loadingText="Deleting...">
                            Delete my account
                        </Button>
                    </div>
                </form>
            </Modal>
        </>
    );
};

export default DeleteAccountCard;