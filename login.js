let cheker = localStorage.getItem("name")
if (cheker) {
    window.location.href = "index.html"
}

const loginForm = document.querySelector("#loginForm")
const nam = document.querySelector("#name")
const pin = document.querySelector("#pin")

loginForm.addEventListener("submit", (e) => {
    e.preventDefault()

    const nm = nam.value.trim()
    const pn = pin.value.trim()
    if (!nm || !pn) return

    localStorage.setItem("name", nm)
    localStorage.setItem("pin", pn)

    console.log(`"${nm}" logged in successfully with pin "${pn}"`)
    nam.value = ""
    pin.value = ""
    window.location.href = "index.html"
})
