// Getting document element's
inputs = document.querySelectorAll(".choice") // array of checkbox elements
generatePasswordButton = document.getElementById("submit")
lengthInput = document.querySelector("input[name='length']")
output = document.querySelector("input[name='password']")
copyblock = document.querySelector(".output")
copied = document.querySelector(".copied")
warning = document.getElementById("warning")
warningLength = document.getElementById("warning-length")
// Helper variables keeping track of form states
let checked = true
let properLength = true

// Called every time we change checkbox input value
function checker()
{
    checked = false;
    inputs.forEach(input => { // Goes over all checkbox elements and checks if any of them are marked
        if (input.checked)
        {
            warning.style.display = "none"
            checked = true;
            if(properLength){ // Only removes the attribute if length is between 6-99 characters as well
                generatePasswordButton.removeAttribute("disabled")
            }
        }
    })
    if (!checked) // If none of them are marked then it shows warning text and disabled submit button
    {
        warning.style.display = "block"
        generatePasswordButton.setAttribute("disabled",true)
    }
}

// Called every time we change length input value
function controlLength()
{
    if (lengthInput.value < 6 || lengthInput.value > 99)
    {
        properLength = false
        warningLength.style.display = "block"
        generatePasswordButton.setAttribute("disabled",true)
        return
    } 
    properLength = true
    warningLength.style.display = "none"
    if (checked) // Only removes the attribute if at least one of the checkboxes is checked
    {
        generatePasswordButton.removeAttribute("disabled")
    } 
}

// Function that generates a password based on object input
function generatePassword({length=6, uppercase=false, lowercase=false, number=false, symbol=false})
{
    // All characters, numbers, symbols that we will work with
    const characters = "abcdefghijklmnopqrstuvwxyz"
    const numbers = "0123456789"
    const symbols = "!@#$%^&*()_+-=[]{}|;:,.<>?/"

    // Creating our base string of included characters
    let base = lowercase ? characters : ""
    base += uppercase ? characters.toUpperCase() : ""
    base += number ? numbers : ""
    base += symbol ? symbols : ""

    // Creating array of "length" elements and we fill it with 32 bite random positive numbers
    const helpArray = new Uint32Array(length)
    window.crypto.getRandomValues(helpArray)

    // We go over the created array and for each generated number we concate a character to password
    let password = ""
    for (let number of helpArray)
    {
        // Since the array is filled with 32 bite positive numbers we need to use modulo
        password += base[number % base.length] 
    }

    return password
}

// In a lot of aspects similiar to generatePassword but here we are calculating entropy to decide on it's strength
function calculateStrength({length=6, uppercase=false, lowercase=false, number=false, symbol=false})
{
    // Same process as with generatePassword function
    let numOfChars = lowercase ? 26 : 0
    numOfChars += uppercase ? 26 : 0
    numOfChars += number ? 10 : 0
    numOfChars += symbol ? 27 : 0

    // log2(characters^length) - equation to generate entropy
    entropy = Math.log2(Math.pow(numOfChars, length))

    switch (true)
    {
        case entropy<28: return "Very weak"
        case entropy<36: return "Weak"
        case entropy<60: return "Moderate"
        case entropy<128: return "Strong"
        default: return "Very strong"
    }
}

// Helper function that generates object with values of all inputs
function objectOfValues()
{
    object = {
        length: lengthInput.value
    }
    inputs.forEach(input => {
        object[input.name] = input.checked
    })
    return object
}

// This function just combines our helper function with calculateStrength function and assigns value
function strengthProvider()
{
    // Checks if value already has password and resets it if true - this allows us to "reset" password after generating one
    if (output.value != "")
    {
        output.value = ""
    }
    output.placeholder = calculateStrength(objectOfValues())
}

// Event listener for our output block
copyblock.addEventListener("click",() => {
    if (output.value == "") // If the value is empty we don't do anything
    {
        return
    }
    try{
        navigator.clipboard.writeText(output.value); // Copy output value into users clipboard

        // Activates "Copied!" overall for one second
        copied.style.display = "flex"
        setTimeout(() => {
            copied.style.display = "none"
        },1000)
    }catch(error){
        console.log(error.message)
    }
})

// Event listener for submit button
generatePasswordButton.addEventListener("click",(e) => {
    e.preventDefault()
    output.value = generatePassword(objectOfValues())
})

// We loop over all checkbox elements and assign checker/strengthProvider functions
inputs.forEach(input => {
    input.addEventListener("change", checker)
    input.addEventListener("change", strengthProvider)
})

// Since length input isn't in our array of checkbox elements we need to assign it seperate
lengthInput.addEventListener("change", strengthProvider)
lengthInput.addEventListener("change", controlLength)