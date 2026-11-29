
// ======================================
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
const auditionConfirmation = document.getElementById("auditionConfirmation");
const confirmationSummary = document.getElementById("confirmationSummary");
const submitAnotherBtn = document.getElementById("submitAnotherBtn");


// ======================================
// SUBMIT AUDITION
// ======================================

auditionForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    if (!auditionForm.checkValidity()) {
        auditionForm.reportValidity();
        return;
    }

    const selectedCategory = document.querySelector(
        'input[name="category"]:checked'
    );

    if (!selectedCategory) {
        alert("Please select an idol category.");
        return;
    }

    const selectedSkills = Array.from(
        document.querySelectorAll('input[name="skills"]:checked')
    ).map(skill => skill.value);


    // ======================================
    // COLLECT APPLICATION INFORMATION
    // ======================================

    const application = {
        creator_name: document.getElementById("creatorName").value.trim(),
        creator_email: document.getElementById("creatorEmail").value.trim(),
        oc_name: document.getElementById("ocName").value.trim(),
        age_range: document.getElementById("ageRange").value,
        nationality: document.getElementById("nationality").value.trim(),
        category: selectedCategory.value,
        skills: selectedSkills,
        character_lore: document.getElementById("characterLore").value.trim(),
        reference_link: document.getElementById("referenceLink").value.trim(),
        creator_message: document.getElementById("creatorMessage").value.trim()
    };


    // ======================================
    // SUBMIT BUTTON
    // ======================================

    const submitButton = auditionForm.querySelector(
        'button[type="submit"]'
    );

    if (submitButton && submitButton.disabled) {
        return;
    }

    const originalButtonText = submitButton
        ? submitButton.innerHTML
        : "";

    if (submitButton) {
        submitButton.disabled = true;
        submitButton.innerHTML = "SUBMITTING...";
    }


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
        // SEND STARDUST NOTIFICATION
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
        // SHOW SUBMISSION CONFIRMATION
        // ======================================

        confirmationSummary.textContent =
            "Thank you, " + application.creator_name +
            "! Your application for " + application.oc_name +
            " has been successfully received by STARDUST ENTERTAINMENT. " +
            "Our team will review your submission." +
            emailNotice;


        // HIDE COMPLETED FORM

        auditionForm.hidden = true;

        // SHOW CONFIRMATION PAGE

        auditionConfirmation.hidden = false;

        auditionConfirmation.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });


    } catch (error) {

        // ======================================
        // SUBMISSION ERROR
        // ======================================

        console.error("Supabase submission error:", error);

        alert(
            "Submission Error: " +
            (error.message || "Unknown error") +
            (error.details ? "\nDetails: " + error.details : "") +
            (error.hint ? "\nHint: " + error.hint : "")
        );

    } finally {

        // ======================================
        // RESTORE SUBMIT BUTTON
        // ======================================

        if (submitButton) {
            submitButton.disabled = false;
            submitButton.innerHTML = originalButtonText;
        }

    }

});


// ======================================
// SUBMIT ANOTHER ENTRY
// ======================================

submitAnotherBtn.addEventListener("click", function() {

    // CLEAR ALL PREVIOUS ANSWERS

    auditionForm.reset();

    // HIDE CONFIRMATION

    auditionConfirmation.hidden = true;

    // SHOW A FRESH FORM

    auditionForm.hidden = false;

    // RETURN TO THE TOP OF THE FORM

    auditionForm.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

});
