
// ======================================
// STARDUST ENTERTAINMENT
// AUDITION APPLICATION SYSTEM
// SUPABASE CONNECTION
// ======================================

const SUPABASE_URL =
    "https://uisixbwpukpyyczwummd.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_7GUhggQUBgBp1R_QgH3KTg_GMfPwWrT";

const supabaseClient = supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);


// ======================================
// GET HTML ELEMENTS
// ======================================

const auditionForm = document.getElementById("auditionForm");

const auditionConfirmation = document.getElementById(
    "auditionConfirmation"
);

const confirmationSummary = document.getElementById(
    "confirmationSummary"
);

const submitAnotherBtn = document.getElementById(
    "submitAnotherBtn"
);

const submitButton = document.getElementById(
    "submitAuditionBtn"
);


// ======================================
// CHECK REQUIRED HTML ELEMENTS
// ======================================

if (
    auditionForm &&
    auditionConfirmation &&
    confirmationSummary &&
    submitAnotherBtn &&
    submitButton
) {

    // ======================================
    // SUBMIT AUDITION APPLICATION
    // ======================================

    auditionForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        // ======================================
        // PREVENT DUPLICATE SUBMISSIONS
        // ======================================

        if (submitButton.disabled) {
            return;
        }

        // ======================================
        // VALIDATE FORM
        // ======================================

        if (!auditionForm.checkValidity()) {

            auditionForm.reportValidity();

            return;
        }

        // ======================================
        // VALIDATE IDOL CATEGORY
        // ======================================

        const selectedCategory = document.querySelector(
            'input[name="category"]:checked'
        );

        if (!selectedCategory) {

            alert("Please select an idol category.");

            return;
        }

        // ======================================
        // COLLECT CHARACTER SKILLS
        // ======================================

        const selectedSkills = Array.from(
            auditionForm.querySelectorAll(
                'input[name="skills"]:checked'
            )
        ).map(skill => skill.value);


        // ======================================
        // COLLECT APPLICATION INFORMATION
        // KEEP DATABASE FIELD NAMES
        // ======================================

        const application = {

            creator_name: document.getElementById(
                "creatorName"
            ).value.trim(),

            creator_email: document.getElementById(
                "creatorEmail"
            ).value.trim(),

            oc_name: document.getElementById(
                "ocName"
            ).value.trim(),

            age_range: document.getElementById(
                "ageRange"
            ).value,

            nationality: document.getElementById(
                "nationality"
            ).value.trim(),

            category: selectedCategory.value,

            skills: selectedSkills,

            character_lore: document.getElementById(
                "characterLore"
            ).value.trim(),

            reference_link: document.getElementById(
                "referenceLink"
            ).value.trim(),

            creator_message: document.getElementById(
                "creatorMessage"
            ).value.trim()

        };


        // ======================================
        // DISABLE SUBMIT BUTTON
        // ======================================

        const originalButtonText = submitButton.innerHTML;

        submitButton.disabled = true;

        submitButton.innerHTML =
            '<span>SUBMITTING APPLICATION...</span>';


        try {

            // ======================================
            // SAVE APPLICATION TO SUPABASE
            // ======================================

            const { error } = await supabaseClient
                .from("audition_applications")
                .insert([application]);

            if (error) {
                throw error;
            }


            // ======================================
            // SEND STARDUST NOTIFICATION EMAIL
            // ======================================

            let emailNotice = "";

            try {

                const { data, error: emailError } =
                    await supabaseClient.functions.invoke(
                        "send-audition-email",
                        {
                            body: {
                                application: application
                            }
                        }
                    );

                if (emailError || !data?.success) {

                    console.error(
                        "STARDUST notification error:",
                        emailError || data
                    );

                    emailNotice =
                        " Your application was saved successfully, but the email notification could not be sent.";

                }

            } catch (emailError) {

                console.error(
                    "STARDUST notification error:",
                    emailError
                );

                emailNotice =
                    " Your application was saved successfully, but the email notification could not be sent.";

            }


            // ======================================
            // PERSONALIZED CONFIRMATION MESSAGE
            // ======================================

            confirmationSummary.textContent =

                "Thank you, " +
                application.creator_name +

                "! Your application for " +
                application.oc_name +

                " has been successfully received by STARDUST ENTERTAINMENT. " +

                "Our team will review your submission. " +

                "Thank you for sharing your original idol character with us." +

                emailNotice;


            // ======================================
            // HIDE AUDITION FORM
            // ======================================

            auditionForm.hidden = true;


            // ======================================
            // SHOW APPLICATION CONFIRMATION
            // ======================================

            auditionConfirmation.hidden = false;


            // ======================================
            // SCROLL TO CONFIRMATION
            // ======================================

            auditionConfirmation.scrollIntoView({

                behavior: "smooth",

                block: "center"

            });


        } catch (error) {

            // ======================================
            // SUBMISSION ERROR
            // ======================================

            console.error(
                "Supabase submission error:",
                error
            );

            alert(
                "Submission Error: " +

                (error.message || "Unknown error") +

                (error.details
                    ? "\nDetails: " + error.details
                    : "") +

                (error.hint
                    ? "\nHint: " + error.hint
                    : "")
            );

        } finally {

            // ======================================
            // RESTORE SUBMIT BUTTON
            // ======================================

            submitButton.disabled = false;

            submitButton.innerHTML = originalButtonText;

        }

    });


    // ======================================
    // SUBMIT ANOTHER CHARACTER
    // ======================================

    submitAnotherBtn.addEventListener("click", function() {

        // ======================================
        // RESET PREVIOUS APPLICATION
        // ======================================

        auditionForm.reset();


        // ======================================
        // CLEAR OLD CONFIRMATION MESSAGE
        // ======================================

        confirmationSummary.textContent =
            "Thank you for your submission!";


        // ======================================
        // HIDE CONFIRMATION SECTION
        // ======================================

        auditionConfirmation.hidden = true;


        // ======================================
        // SHOW NEW AUDITION FORM
        // ======================================

        auditionForm.hidden = false;


        // ======================================
        // RESTORE SUBMIT BUTTON
        // ======================================

        submitButton.disabled = false;

        submitButton.innerHTML =
            'SUBMIT AUDITION <span>→</span>';


        // ======================================
        // SCROLL TO NEW FORM
        // ======================================

        auditionForm.scrollIntoView({

            behavior: "smooth",

            block: "start"

        });

    });


} else {

    // ======================================
    // HTML ELEMENT ERROR
    // ======================================

    console.error(
        "STARDUST audition page: One or more required HTML elements are missing."
    );

}
