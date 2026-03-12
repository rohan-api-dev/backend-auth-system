const express = require("express")

const router = express.Router()
const validate = require("../middlewares/validateMiddleware")
const { registerSchema } = require("../validators/authValidator")
const {
    registerUser,
    loginUser,
    refreshAccessToken,
    logoutUser,

} = require("../controllers/auth.controller")

router.post(
    "/register",
    validate(registerSchema),
    registerUser
)
//router.post("/register", registerUser)

router.post("/login", loginUser)

router.post("/refresh-token", refreshAccessToken)
router.post("/logout", logoutUser)


module.exports = router