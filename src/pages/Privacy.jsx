import {Link} from "react-router-dom";
import LegalLayout, {LegalList, LegalSection} from "../components/LegalLayout.jsx";
import {CONTACT_EMAIL, MIN_AGE, PROVIDERS, UNACTIVATED_RETENTION_DAYS} from "../util/legalInfo.js";

const LINK = "font-medium text-blue-600 hover:text-blue-700";

const Privacy = () => (
    <LegalLayout
        pageTitle="Privacy Policy"
        title="Privacy Policy"
        intro="This policy explains what personal data FinTrack collects, why we collect it, where it is kept, how long we keep it, and the choices you have. We have tried to keep it short and in plain English."
    >
        <LegalSection title="1. Who is responsible">
            <p>
                FinTrack is a personal finance tracker built and run by Adib Mahfuj, an individual based in
                Bangladesh. If you have any question about your data, write to{" "}
                <a href={`mailto:${CONTACT_EMAIL}`} className={LINK}>
                    {CONTACT_EMAIL}
                </a>
                .
            </p>
        </LegalSection>

        <LegalSection title="2. What data we collect">
            <LegalList
                items={[
                    "Account details: your full name, your email address and your password. The password is stored only as a salted hash, so we cannot read it.",
                    "Profile photo (optional): the image you upload. It is stored with Cloudinary and we keep the link to it.",
                    "Your records: the categories, income entries and expense entries you add (name, amount, date, icon and category).",
                    "Account records: when your account was created and last changed, whether it is activated, when you last changed your password, the version of the Terms and Privacy Policy you agreed to and when, and short-lived tokens used for email activation and password reset.",
                    "Technical data: your IP address is used in the server's memory to limit repeated sign-in and sign-up attempts, and is not saved in our database. Our hosting providers may keep standard request logs, which include IP addresses, for a limited time.",
                ]}
            />
            <p>We do not ask for bank logins, card numbers or government ID numbers.</p>
        </LegalSection>

        <LegalSection title="3. Why we use your data">
            <LegalList
                items={[
                    "To create and secure your account, and to let you sign in.",
                    "To store your records and show them back to you as lists, charts and Excel reports.",
                    "To send the emails described below.",
                    "To prevent abuse, such as repeated password guessing.",
                ]}
            />
            <p>
                We use your data on the basis of the consent you give when you sign up and because it is needed to
                provide the service you asked for. We do not use your data for advertising and we do not sell it.
            </p>
        </LegalSection>

        <LegalSection title="4. Emails we send">
            <LegalList
                items={[
                    "An activation link when you sign up, and a password reset link when you ask for one.",
                    "A daily reminder (around 10 PM Bangladesh time) to add your income and expenses.",
                    "A daily summary of your expenses (around 11 PM) on days when you have added expenses.",
                    "Reports you ask us to email you, with an Excel file attached.",
                    "A short confirmation if you delete your account.",
                ]}
            />
            <p>
                There is currently no setting to turn off the daily reminder and summary. If you want them to stop,
                contact us or delete your account.
            </p>
        </LegalSection>

        <LegalSection title="5. Who we share data with">
            <p>We use these services to run FinTrack. Each of them handles only the data it needs for its job:</p>
            <ul className="list-disc space-y-1.5 pl-5">
                {PROVIDERS.map((provider) => (
                    <li key={provider.name}>
                        <span className="font-medium text-gray-800">{provider.name}</span>: {provider.role}
                        {provider.region ? ` Servers in ${provider.region}.` : ""}
                    </li>
                ))}
            </ul>
            <p>
                We do not use advertising or analytics tools. We may share data if the law requires it. Because
                these services run in different countries, your data may be processed outside Bangladesh.
            </p>
        </LegalSection>

        <LegalSection title="6. How long we keep data">
            <LegalList
                items={[
                    "Your account and records are kept until you delete your account.",
                    `An account whose email was never confirmed is deleted automatically after ${UNACTIVATED_RETENTION_DAYS} days.`,
                    "When you delete your account, your profile, categories and entries are removed from our database straight away, and we try to delete your profile photo from Cloudinary.",
                    "Copies in our database provider's backups disappear when those backups expire, after a limited period set by the provider.",
                    "If you replace your profile photo, the earlier image may stay stored at Cloudinary for some time.",
                    "Emails we send are processed by Brevo, which keeps delivery records for a period set by Brevo.",
                ]}
            />
        </LegalSection>

        <LegalSection title="7. Your rights and choices">
            <LegalList
                items={[
                    "Download your data: on the Profile page, use Your data. You get a ZIP file with a JSON file and CSV files for your incomes and expenses.",
                    "Delete your account: on the Profile page, use Delete account. You confirm with your password, and your data is deleted.",
                    "Correct your data: you can change your name and photo on the Profile page. Your email address cannot be changed in the app, so contact us if you need that.",
                    "Withdraw your consent: delete your account, or stop using FinTrack.",
                    "Ask a question or raise a concern: write to us at the address below. We aim to reply within 14 days.",
                ]}
            />
        </LegalSection>

        <LegalSection title="8. Security">
            <p>
                Connections to FinTrack use HTTPS. Passwords are stored as salted hashes. Each account can only see its
                own records. Repeated sign-in, sign-up and password attempts are rate limited. No system is perfectly
                secure. If a breach affects your data, we will tell the people affected and the authorities as the law
                requires.
            </p>
        </LegalSection>

        <LegalSection title="9. Browser storage and third-party content">
            <p>
                FinTrack keeps a sign-in token in your browser&apos;s local storage so you stay signed in for up to 24
                hours. We do not use cookies for tracking. The website loads its font from Google Fonts and emoji images
                for the category icon picker from a public content delivery network, so those services may see your IP
                address and browser details when a page loads.
            </p>
        </LegalSection>

        <LegalSection title="10. Age">
            <p>FinTrack is for people aged {MIN_AGE} or older. We do not knowingly collect data from children.</p>
        </LegalSection>

        <LegalSection title="11. Changes to this policy">
            <p>
                We may update this policy. The date at the top shows the latest version. For important changes we will
                try to let registered users know. Our{" "}
                <Link to="/terms" className={LINK}>
                    Terms of Service
                </Link>{" "}
                explain the rules for using FinTrack.
            </p>
        </LegalSection>

        <LegalSection title="12. Contact">
            <p>
                Adib Mahfuj, Bangladesh.{" "}
                <a href={`mailto:${CONTACT_EMAIL}`} className={LINK}>
                    {CONTACT_EMAIL}
                </a>
            </p>
        </LegalSection>
    </LegalLayout>
);

export default Privacy;