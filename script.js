document.addEventListener('DOMContentLoaded', () => {
    const CURRENT_YEAR = 2025;
    const CURRENT_DATE = new Date('2025-09-01');

    // DOM elements
    const form = document.getElementById('insuranceForm');
    const genderSelect = document.getElementById('gender');
    const dobInput = document.getElementById('dob');
    const vehicleValueInput = document.getElementById('vehicleValue');
    const vehicleYearInput = document.getElementById('vehicleYear');
    const annualKmInput = document.getElementById('annualKm');
    const claimsRadioBtns = document.getElementsByName('claimsPast6y');
    const cameraRadioBtns = document.getElementsByName('camera');
    const claimsDetailsSection = document.getElementById('claimsDetailsSection');
    const numClaimsInput = document.getElementById('numClaims');
    const claimAmountsContainer = document.getElementById('claimAmountsContainer');
    const resultSection = document.getElementById('resultSection');
    const successResult = document.getElementById('successResult');
    const failResult = document.getElementById('failResult');
    const annualPriceSpan = document.getElementById('annualPrice');
    const monthlyPriceSpan = document.getElementById('monthlyPrice');
    const rejectionReasonsList = document.getElementById('rejectionReasons');
    const resetBtn = document.getElementById('resetBtn');

    // --- Helper Functions ---

    // Calculate age from date of birth input value
    function getAge(dobValue) {
        if (!dobValue) return -1;
        const dob = new Date(dobValue);
        const today = new Date();
        let age = today.getFullYear() - dob.getFullYear();
        const m = today.getMonth() - dob.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
            age--;
        }
        return age;
    }

    // Show error message for a specific field
    function setError(inputElement, message, errorElementId) {
        inputElement.classList.add('invalid');
        document.getElementById(errorElementId).textContent = message;
    }

    // Clear error message
    function clearError(inputElement, errorElementId) {
        inputElement.classList.remove('invalid');
        document.getElementById(errorElementId).textContent = '';
    }

    // --- Progressive Disclosure ---

    // Listen for changes on "Claims in last 6 years" radio buttons
    Array.from(claimsRadioBtns).forEach(radio => {
        radio.addEventListener('change', (e) => {
            if (e.target.value === 'oui') {
                claimsDetailsSection.classList.remove('hidden');
                numClaimsInput.setAttribute('required', 'required');
            } else {
                claimsDetailsSection.classList.add('hidden');
                numClaimsInput.removeAttribute('required');
                numClaimsInput.value = '';
                claimAmountsContainer.innerHTML = '';
            }
        });
    });

    // Listen for changes on "Number of claims" to generate amount inputs
    numClaimsInput.addEventListener('input', (e) => {
        const count = parseInt(e.target.value) || 0;
        generateClaimAmountInputs(count);
    });

    // Generate dynamic input fields for each claim amount
    function generateClaimAmountInputs(count) {
        claimAmountsContainer.innerHTML = '';
        if (count > 20) count = 20;

        for (let i = 1; i <= count; i++) {
            const div = document.createElement('div');
            div.className = 'form-group claim-amount-group';
            
            const label = document.createElement('label');
            label.textContent = `Pour la réclamation #${i}, quel montant avez-vous réclamé ($)?`;
            label.setAttribute('for', `claimAmount${i}`);

            const input = document.createElement('input');
            input.type = 'number';
            input.id = `claimAmount${i}`;
            input.className = 'claim-amount-input';
            input.min = '0';
            input.placeholder = 'ex: 500';
            input.required = true;

            input.addEventListener('input', (e) => {
                 if (e.target.value < 0) {
                     e.target.classList.add('invalid');
                 } else {
                     e.target.classList.remove('invalid');
                 }
            });

            div.appendChild(label);
            div.appendChild(input);
            claimAmountsContainer.appendChild(div);
        }
    }

    // --- Validation Event Listeners (Immediate Feedback) ---

    genderSelect.addEventListener('change', validateGender);
    dobInput.addEventListener('change', validateDob);
    vehicleValueInput.addEventListener('input', validateVehicleValue);
    vehicleYearInput.addEventListener('input', validateVehicleYear);
    annualKmInput.addEventListener('input', validateAnnualKm);
    numClaimsInput.addEventListener('input', validateNumClaims);

    function validateGender() {
        if (!genderSelect.value) {
            setError(genderSelect, "Veuillez sélectionner un genre.", "genderError");
            return false;
        }
        clearError(genderSelect, "genderError");
        return true;
    }

    function validateDob() {
        const age = getAge(dobInput.value);
        if (!dobInput.value || age < 0) {
             setError(dobInput, "Veuillez entrer une date valide.", "dobError");
             return false;
        }
        clearError(dobInput, "dobError");
        return true;
    }

    function validateVehicleValue() {
        if (vehicleValueInput.value < 0 || vehicleValueInput.value === '') {
            setError(vehicleValueInput, "La valeur doit être positive.", "vehicleValueError");
            return false;
        }
        clearError(vehicleValueInput, "vehicleValueError");
        return true;
    }

    function validateVehicleYear() {
        if (vehicleYearInput.value.length === 4) {
             const year = parseInt(vehicleYearInput.value);
             if (year < 1900 || year > CURRENT_YEAR + 1) {
                 setError(vehicleYearInput, "Année invalide.", "vehicleYearError");
                 return false;
             }
             clearError(vehicleYearInput, "vehicleYearError");
             return true;
        }
        return false;
    }

    function validateAnnualKm() {
        if (annualKmInput.value < 0 || annualKmInput.value === '') {
            setError(annualKmInput, "Le kilométrage doit être positif.", "annualKmError");
            return false;
        }
        clearError(annualKmInput, "annualKmError");
        return true;
    }

    function validateNumClaims() {
        if (numClaimsInput.required && (numClaimsInput.value < 0 || numClaimsInput.value === '')) {
             setError(numClaimsInput, "Nombre invalide.", "numClaimsError");
             return false;
        }
        clearError(numClaimsInput, "numClaimsError");
        return true;
    }

    // --- Main Calculation & Submission ---

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const data = {
            gender: genderSelect.value,
            age: getAge(dobInput.value),
            vehicleValue: parseFloat(vehicleValueInput.value) || 0,
            vehicleYear: parseInt(vehicleYearInput.value) || CURRENT_YEAR,
            annualKm: parseFloat(annualKmInput.value) || 0,
            hasCamera: document.querySelector('input[name="camera"]:checked')?.value === 'oui',
            hasClaims: document.querySelector('input[name="claimsPast6y"]:checked')?.value === 'oui',
            numClaims: 0,
            totalClaimAmount: 0
        };

        if (data.hasClaims) {
            data.numClaims = parseInt(numClaimsInput.value) || 0;
            const amountInputs = document.querySelectorAll('.claim-amount-input');
            amountInputs.forEach(input => {
                data.totalClaimAmount += parseFloat(input.value) || 0;
            });
        }

        const rejectionReasons = checkUninsurable(data);

        if (rejectionReasons.length > 0) {
            showRejection(rejectionReasons);
        } else {
            const quote = calculateQuote(data);
            showSuccess(quote);
        }
    });

    // Check all rejection criteria based on provided data
    function checkUninsurable(data) {
        const reasons = [];
        const vehicleAge = CURRENT_YEAR - data.vehicleYear;

        if (data.gender === 'femme' && data.age < 16) reasons.push("Femme de moins de 16 ans.");
        if (data.gender === 'homme' && data.age < 18) reasons.push("Homme de moins de 18 ans.");
        if (data.gender === 'non-binaire' && data.age < 18) reasons.push("Personne non-binaire de moins de 18 ans.");
        if (data.age >= 100) reasons.push("Personne de 100 ans ou plus.");
        if (vehicleAge > 25) reasons.push("Véhicule de plus de 25 ans.");
        if (data.vehicleValue > 100000) reasons.push("Véhicule de plus de 100 000$.");
        if (data.numClaims > 4) reasons.push("Plus de 4 réclamations.");
        if (data.totalClaimAmount > 35000) reasons.push("Plus de 35 000$ de réclamations.");
        if (data.annualKm > 50000) reasons.push("Plus de 50 000 km par année.");
        if (!data.hasCamera) reasons.push("Véhicule sans caméra de recul.");

        return reasons;
    }

    // Calculate the insurance quote if insurable
    function calculateQuote(data) {
        let baseAmount = 0;

        if ((data.gender === 'homme' || data.gender === 'non-binaire') && data.age < 25) {
            baseAmount = data.vehicleValue * 0.05;
        } 
        else if (data.age >= 75) {
            baseAmount = data.vehicleValue * 0.04;
        }
        else {
            baseAmount = data.vehicleValue * 0.015;
        }

        let annualPremium = baseAmount + (350 * data.numClaims) + (0.02 * data.annualKm);

        if (data.totalClaimAmount > 25000) {
            annualPremium += 700;
        }

        return annualPremium;
    }

    // --- UI Updates for Results ---

    // Show the success screen with calculated prices
    function showSuccess(annualPremium) {
        form.classList.add('hidden');
        resultSection.classList.remove('hidden');
        successResult.classList.remove('hidden');
        failResult.classList.add('hidden');

        annualPriceSpan.textContent = annualPremium.toFixed(2);
        monthlyPriceSpan.textContent = (annualPremium / 12).toFixed(2);
    }

    // Show the rejection screen
    function showRejection(reasons) {
        form.classList.add('hidden');
        resultSection.classList.remove('hidden');
        successResult.classList.add('hidden');
        failResult.classList.remove('hidden');   
    }

    // Reset application to its initial state
    resetBtn.addEventListener('click', () => {
        form.reset();
        form.classList.remove('hidden');
        resultSection.classList.add('hidden');
        claimsDetailsSection.classList.add('hidden');
        claimAmountsContainer.innerHTML = '';
        
        document.querySelectorAll('.error-msg').forEach(el => el.textContent = '');
        document.querySelectorAll('.invalid').forEach(el => el.classList.remove('invalid'));
    });

});