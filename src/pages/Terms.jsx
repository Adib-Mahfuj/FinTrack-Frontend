import {Link} from "react-router-dom";
import LegalLayout, {LegalList, LegalSection} from "../components/LegalLayout.jsx";
import {CONTACT_EMAIL, MIN_AGE, UNACTIVATED_RETENTION_DAYS} from "../util/legalInfo.js";

const LINK = "font-medium text-blue-600 hover:text-blue-700";

const Terms = () => (
    <LegalLayout
        pageTitle="Terms of Service"
        title="Terms of Service"
        intro="These terms are the rules for using FinTrack. By creating an account you agree to them and to our Privacy Policy. If you do not agree, please do not use FinTrack."
    >
        <LegalSection title="1. About FinTrack">
            <p>
                FinTrack is a free personal finance tracker that lets you record income and expenses, organize them with
                categories, and see charts and reports. It is built and run by Adib Mahfuj in Bangladesh as an individual
                project.
            </p>
        </LegalSection>

        <LegalSection title="2. Who can use it">
            <p>You must be at least {MIN_AGE} years old and able to agree to these terms.</p>
        </LegalSection>

        <LegalSection title="3. Your account">
            <LegalList
                items={[
                    "Give correct information and use an email address you own.",
                    "Keep your password private. You are responsible for what happens under your account.",
                    "Tell us if you think someone else has access to your account.",
                ]}
            />
        </LegalSection>

        <LegalSection title="4. Using FinTrack">
            <p>Please do not:</p>
            <LegalList
                items={[
                    "try to access other people's accounts or data;",
                    "attack, overload or disrupt the service, or try to get around its limits;",
                    "use automated tools to create accounts or send large numbers of requests;",
                    "use FinTrack for anything unlawful.",
                ]}
            />
        </LegalSection>

        <LegalSection title="5. Your data">
            <p>
                The records you enter belong to you. You allow us to store and process them only to run FinTrack for you,
                as described in the{" "}
                <Link to="/privacy" className={LINK}>
                    Privacy Policy
                </Link>
                . You can download your data or delete your account at any time from the Profile page.
            </p>
        </LegalSection>

        <LegalSection title="6. Not financial advice">
            <p>
                FinTrack is a record-keeping tool. Its charts and totals are based on what you enter. They are not
                financial, tax, legal or investment advice, and you are responsible for the decisions you make.
            </p>
        </LegalSection>

        <LegalSection title="7. Availability">
            <p>
                FinTrack is offered for free and runs on free hosting plans, so it can be slow to start, may be
                unavailable at times, and may change. We do not promise that it will always be available or free of
                errors. Please keep your own copy of anything important; the data export on the Profile page is there for
                that.
            </p>
        </LegalSection>

        <LegalSection title="8. Emails">
            <p>
                By using FinTrack you agree to receive the emails needed for the service: account activation, password
                reset, a daily reminder and expense summary, and reports you request. The Privacy Policy lists them.
            </p>
        </LegalSection>

        <LegalSection title="9. Ending your use">
            <LegalList
                items={[
                    "You can stop using FinTrack and delete your account at any time.",
                    `An account whose email is never confirmed is deleted after ${UNACTIVATED_RETENTION_DAYS} days.`,
                    "We may suspend or delete accounts that break these terms or put the service or other users at risk.",
                ]}
            />
        </LegalSection>

        <LegalSection title="10. No warranty and limit of liability">
            <p>
                FinTrack is provided &quot;as is&quot;, without warranties of any kind. To the extent the law allows, we
                are not liable for losses that come from using FinTrack, including lost data, incorrect totals or
                downtime. Nothing in these terms limits any right you have under the law that cannot be limited.
            </p>
        </LegalSection>

        <LegalSection title="11. Changes">
            <p>
                We may change these terms or the service. The date at the top shows the latest version. If you keep using
                FinTrack after a change, the new terms apply to you. For important changes we will try to let registered
                users know.
            </p>
        </LegalSection>

        <LegalSection title="12. Governing law">
            <p>These terms are governed by the laws of Bangladesh.</p>
        </LegalSection>

        <LegalSection title="13. Contact">
            <p>
                Questions about these terms:{" "}
                <a href={`mailto:${CONTACT_EMAIL}`} className={LINK}>
                    {CONTACT_EMAIL}
                </a>
            </p>
        </LegalSection>
    </LegalLayout>
);

export default Terms;