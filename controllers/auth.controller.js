const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")

const User = require("../models/user.model")

const {
    generateAccessToken,
    generateRefreshToken
} = require("../utils/token.utils")

// REGISTER
const registerUser = async (req, res) => {

    try {

        const { username, email, password } = req.body

        const hashedPassword = await bcrypt.hash(password, 10)

        const user = await User.create({
            username,
            email,
            password: hashedPassword
        })

        res.status(201).json({
            success: true,
            user
        })

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        })

    }
}

 




// LOGIN
const loginUser = async (req, res) => {

    try {

        const { email, password } = req.body

        const user = await User.findOne({ email })

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            })
        }

        const isMatch = await bcrypt.compare(password, user.password)

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid password"
            })
        }

        const accessToken = generateAccessToken(user)

        const refreshToken = generateRefreshToken(user)

        user.refreshToken = refreshToken
        await user.save()

        res.json({
            accessToken,
            refreshToken
        })

    } catch (error) {

        res.status(500).json({
            message: error.message
        })

    }

}


// REFRESH TOKEN
const refreshAccessToken = async (req, res) => {

    const { refreshToken } = req.body

    if (!refreshToken) {
        return res.status(401).json({
            message: "Refresh token required"
        })
    }

    try {

        const decoded = jwt.verify(
            refreshToken,
            process.env.REFRESH_TOKEN_SECRET
        )

        const user = await User.findById(decoded.id)

        const newAccessToken = generateAccessToken(user)

        res.json({
            accessToken: newAccessToken
        })

    } catch (error) {

        res.status(403).json({
            message: "Invalid refresh token"
        })

    }

}

const logoutUser = async (req, res) => {
    try{
        const { refreshToken } = req.body

        if(!refreshToken) {
            return res.status(400).json({
                message: "Refresh token required"
            })
        }

        const user = await User.findOne({ refreshToken})

        if(!user){
            return res.status(404).json({
                message: "User not found"
            })
        }
        user.refreshToken = null
        await user.save()

        res.json({
            message: "Logged out successfully"
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}

module.exports = {
    registerUser,
    loginUser,
    refreshAccessToken,
    logoutUser,
    
}