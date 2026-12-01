
// Contest Search
const contestSearch = document.getElementById("contest-search");
const contestSection = document.getElementById("informations");

if (contestSearch && contestSection) {
    contestSearch.addEventListener("input", function () {
        const searchValue = this.value.trim().toLowerCase();
        const contestText = contestSection.textContent.toLowerCase();

        contestSection.hidden =
            searchValue !== "" && !contestText.includes(searchValue);
    });
}

// Mock User Database
const mockUsers = {
    jaikaran109: {
        handle: "jaikaran109",
        rating: 408,
        rank: "Newbie",
        contribution: 0
    },
    tourist: {
        handle: "tourist",
        rating: 3822,
        rank: "Legendary Grandmaster",
        contribution: 1000
    },
    jiangly: {
        handle: "jiangly",
        rating: 3631,
        rank: "Legendary Grandmaster",
        contribution: 500
    },
    raunakshukla5861: {
        handle: "raunakshukla5861",
        rating: 1050,
        rank: "Newbie",
        contribution: 0
    }
};

// Find User
const findButton = document.getElementById("find-btn");
const userInput = document.getElementById("user-handle");
const userResult = document.getElementById("user-result");

function findUser() {
    const handle = userInput.value.trim();

    if (!handle) {
        userResult.textContent = "Please enter a Codeforces handle.";
        userResult.className = "result-message error";
        return;
    }

    const user = mockUsers[handle.toLowerCase()];

    if (user) {
        userResult.innerHTML = `
            <h3>User Found!</h3>
            <p><strong>Handle:</strong> ${user.handle}</p>
            <p><strong>Rating:</strong> ${user.rating}</p>
            <p><strong>Rank:</strong> ${user.rank}</p>
            <p><strong>Contribution:</strong> ${user.contribution}</p>
        `;

        userResult.className = "result-message success";
    } else {
        userResult.textContent =
            `User "${handle}" was not found in the mock database.`;

        userResult.className = "result-message error";
    }
}

if (findButton) {
    findButton.addEventListener("click", findUser);
}

if (userInput) {
    userInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            findUser();
        }
    });
}
