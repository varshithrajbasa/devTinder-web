const emailValidator = (emailId) => {
    if (!emailId || !emailId.trim()) {
        return "Email is required.";
    }
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (emailPattern.test(emailId.trim())) {
        return true;
    } else {
        return "Please enter valid email.";
    }
};

const passwordValidator = (password) => {
    if (!password) {
        return "Password is required.";
    }
    const pass = password.trim();
    if (pass.length < 8) {
        return "Password must be at least 8 characters.";
    } else if (pass.length > 20) {
        return "Password must be at most 20 characters.";
    } else {
        const passwordPattern =
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,20}$/;
        if (passwordPattern.test(pass)) {
            return true;
        } else {
            return "Password must contain uppercase, lowercase, number and special character (@$!%*?&).";
        }
    }
};

const nameValidator = (name, fieldName = "Name") => {
    if (!name || !name.trim()) {
        return `${fieldName} is required.`;
    }
    const trimmed = name.trim();
    if (trimmed.length < 2) {
        return `${fieldName} must be at least 2 characters.`;
    }
    if (trimmed.length > 50) {
        return `${fieldName} must be at most 50 characters.`;
    }
    const namePattern = /^[a-zA-Z\s'-]+$/;
    if (!namePattern.test(trimmed)) {
        return `${fieldName} should only contain letters.`;
    }
    return true;
};

const yearOfBirthValidator = (yearOfBirth) => {
    if (yearOfBirth === "" || yearOfBirth === null || yearOfBirth === undefined) {
        return "Year of birth is required.";
    }
    const year = Number(yearOfBirth);
    const currentYear = new Date().getFullYear();
    if (!Number.isInteger(year) || String(yearOfBirth).trim().length !== 4) {
        return "Please enter a valid 4-digit birth year.";
    }
    if (year > currentYear - 10) {
        return `You must be at least 10 years old (born in ${currentYear - 10} or earlier).`;
    }
    if (year < currentYear - 80) {
        return `Please enter a valid birth year (after ${currentYear - 80}).`;
    }
    return true;
};

const ageValidator = (age) => {
    if (age === "" || age === null || age === undefined) {
        return true;
    }
    const num = Number(age);
    if (Number.isNaN(num) || !Number.isInteger(num)) {
        return "Age must be a valid whole number.";
    }
    if (num < 10) {
        return "Age must be at least 1..";
    }
    if (num > 80) {
        return "Please enter a valid age (under 80).";
    }
    return true;
};

const genderValidator = (gender) => {
    if (!gender || gender === "Select One") {
        return "Gender is required.";
    }
    const validGenders = ["Male", "Female", "Other", "Others"];
    if (!validGenders.includes(gender)) {
        return "Please select a valid gender.";
    }
    return true;
};

const taglineValidator = (tagline) => {
    if (!tagline || !tagline.trim()) {
        return true;
    }
    if (tagline.trim().length > 200) {
        return "Tagline must be at most 200 characters.";
    }
    return true;
};

const skillsValidator = (skills) => {
    if (!skills || (typeof skills === "string" && !skills.trim())) {
        return true;
    }
    const skillsList = Array.isArray(skills)
        ? skills
        : skills
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
    if (skillsList.length > 20) {
        return "You can add up to 20 skills.";
    }
    return true;
};

const confirmPasswordValidator = (password, confirmPassword) => {
    if (!confirmPassword) {
        return "Please re-enter your password.";
    }
    if (password !== confirmPassword) {
        return "Passwords do not match.";
    }
    return true;
};

export {
    emailValidator,
    passwordValidator,
    confirmPasswordValidator,
    nameValidator,
    yearOfBirthValidator,
    ageValidator,
    genderValidator,
    skillsValidator,
    taglineValidator,
};
