
/* ==========================================
   STARDUST ENTERTAINMENT
   AUDITION APPLICATION SYSTEM
========================================== */


/* ==========================================
   01. SUPABASE CONNECTION
========================================== */

const SUPABASE_URL =
    "https://uisixbwpukpyyczwummd.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_7GUhggQUBgBp1R_QgH3KTg_GMfPwWrT";


if (!window.supabase) {
    console.error("Supabase library could not be loaded.");
    throw new Error("Supabase library is unavailable.");
}

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);


/* ==========================================
   02. GET HTML ELEMENTS
========================================== */

const auditionForm = document.getElementById(
    "auditionForm"
);

const auditionConfirmation = document.getElementById(
    "auditionConfirmation"
);

const confirmationSummary = document.getElementById(
    "confirmationSummary"
);

const confirmationEmailStatus = document.getElementById(
    "confirmationEmailStatus"
);

const submitAnotherBtn = document.getElementById(
    "submitAnotherBtn"
);

const submitButton = document.getElementById(
    "submitAuditionBtn"
);

const auditionError = document.getElementById(
    "auditionError"
);


/* ==========================================
   03. CHECK REQUIRED ELEMENTS
========================================== */

if (
    !auditionForm ||
    !auditionConfirmation ||
    !confirmationSummary ||
    !confirmationEmailStatus ||
    !submitAnotherBtn ||
    !submitButton ||
    !auditionError
) {
    console.error(
        "STARDUST: Required audition HTML elements are missing."
    );

    throw new Error(
        "Audition page elements could not be initialized."
    );
}


/* ==========================================
   04. FORM UTILITIES
========================================== */

let isSubmitting = false;


function showAuditionError(message) {

    auditionError.textContent = message;

    auditionError.hidden = false;

    auditionError.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}


function clearAuditionError() {

    auditionError.textContent = "";

    auditionError.hidden = true;

}


function setSubmitButtonLoading(loading) {

    submitButton.disabled = loading;

    if (loading) {

        submitButton.innerHTML =
            "<span>SUBMITTING APPLICATION...</span>";

    } else {

        submitButton.innerHTML =
            '<span>SUBMIT AUDITION</span>' +
            '<span class="submit-arrow">→</span>';

    }

}


/* ==========================================
   05. COLLECT APPLICATION INFORMATION
========================================== */

function collectApplication() {

    const selectedCategory = auditionForm.querySelector(
        'input[name="idol-position"]:checked'
    );

    const selectedSkills = Array.from(
        auditionForm.querySelectorAll(
            'input[name="skills"]:checked'
        )
    ).map(function(skill) {
        return skill.value;
    });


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

    return application;

}


/* ==========================================
   06. SEND EMAIL NOTIFICATIONS
========================================== */

async function sendAuditionEmails(application) {

    const { data, error } =
        await supabaseClient.functions.invoke(
            "send-audition-email",
            {
                body: {
                    application: application
                }
            }
        );


    if (error) {

        console.error(
            "STARDUST email notification error:",
            error
        );

        return {
            success: false,
            message: "Email notification could not be completed."
        };

    }


    if (!data || data.success !== true) {

        console.error(
            "STARDUST email function response:",
            data
        );

        return {
            success: false,
            message: "Email notification could not be completed."
        };

    }


    return {
        success: true,
        message: "Email notifications processed successfully."
    };

}


/* ==========================================
   07. SUBMIT AUDITION APPLICATION
========================================== */

auditionForm.addEventListener(
    "submit",
    async function(event) {

        event.preventDefault();


        /* PREVENT DUPLICATE SUBMISSIONS */

        if (isSubmitting) {
            return;
        }


        clearAuditionError();


        /* VALIDATE REQUIRED FIELDS */

        if (!auditionForm.checkValidity()) {

            auditionForm.reportValidity();

            return;

        }


        /* CHECK CATEGORY */

        const selectedCategory = auditionForm.querySelector(
            'input[name="idol-position"]:checked'
        );

        if (!selectedCategory) {

            showAuditionError(
                "Please select an idol position or category."
            );

            return;

        }


        /* COLLECT APPLICATION */

        const application = collectApplication();


        /* CHECK EMAIL */

        if (!application.creator_email) {

            showAuditionError(
                "Please provide a valid email address."
            );

            return;

        }


        /* START SUBMISSION */

        isSubmitting = true;

        setSubmitButtonLoading(true);


        try {

            /* ======================================
               STEP 1: SAVE APPLICATION TO SUPABASE
            ====================================== */

            const { error: databaseError } =
                await supabaseClient
                    .from("audition_applications")
                    .insert([application]);


            if (databaseError) {

                throw databaseError;

            }


            /* ======================================
               STEP 2: SEND EMAIL NOTIFICATIONS
            ====================================== */

            let emailResult = {
                success: false
            };


            try {

                emailResult = await sendAuditionEmails(
                    application
                );

            } catch (emailError) {

                console.error(
                    "STARDUST email error:",
                    emailError
                );

                emailResult = {
                    success: false
                };

            }


            /* ======================================
               STEP 3: DISPLAY SUCCESS MESSAGE
            ====================================== */

            confirmationSummary.textContent =

                "Thank you, " +
                application.creator_name +
                "! Your application for " +
                application.oc_name +
                " has been successfully received by STARDUST ENTERTAINMENT. " +
                "Our team will review your submission.";


            /* EMAIL STATUS */

            if (emailResult.success) {

                confirmationEmailStatus.textContent =

                    "Your application has been recorded and the email notification process has completed.";

            } else {

                confirmationEmailStatus.textContent =

                    "Your application has been successfully recorded. However, the email notification could not be completed. Your submission is still saved.";

            }


            /* ======================================
               STEP 4: HIDE FORM
            ====================================== */

            auditionForm.hidden = true;


            /* ======================================
               STEP 5: SHOW CONFIRMATION
            ====================================== */

            auditionConfirmation.hidden = false;


            /* ======================================
               STEP 6: SCROLL TO CONFIRMATION
            ====================================== */

            auditionConfirmation.scrollIntoView({

                behavior: "smooth",

                block: "center"

            });


        } catch (error) {

            /* ======================================
               DATABASE SUBMISSION ERROR
            ====================================== */

            console.error(
                "STARDUST audition submission error:",
                error
            );


            showAuditionError(
                "We could not submit your application. " +
                "Please check your connection and try again. " +
                "If the problem continues, please contact STARDUST ENTERTAINMENT."
            );


        } finally {

            isSubmitting = false;

            setSubmitButtonLoading(false);

        }

    }
);


/* ==========================================
   08. SUBMIT ANOTHER CHARACTER
========================================== */

submitAnotherBtn.addEventListener(
    "click",
    function() {

        /* RESET FORM */

        auditionForm.reset();


        /* CLEAR OLD MESSAGES */

        clearAuditionError();

        confirmationSummary.textContent =
            "Thank you for your submission!";

        confirmationEmailStatus.textContent =
            "Your application has been recorded.";


        /* HIDE CONFIRMATION */

        auditionConfirmation.hidden = true;


        /* SHOW FORM */

        auditionForm.hidden = false;


        /* RESTORE BUTTON */

        isSubmitting = false;

        setSubmitButtonLoading(false);


        /* SCROLL TO FORM */

        auditionForm.scrollIntoView({

            behavior: "smooth",

            block: "start"

        });

    }
);


/* ==========================================
   09. INITIALIZE AUDITION PAGE
========================================== */

console.log(
    "STARDUST ENTERTAINMENT audition system initialized."
);

