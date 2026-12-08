const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const prisma = require('../utils/prismaClient');

const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET;
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET;

const hashPassword = async (password) => {
    return await bcrypt.hash(password, 12);
};

const verifyPassword = async (password, hash) => {
    return await bcrypt.compare(password, hash);
};

const generateAccessToken = (user) => {
    return jwt.sign({ userId: user.id, email: user.email}, ACCESS_TOKEN_SECRET, {
        expiresIn: '15m'
    });
};

const generateRefreshToken = async (user) => {
    const token = jwt.sign({ userId: user.id }, REFRESH_TOKEN_SECRET, {
        expiresIn: '7d'
    });

    const expiresAt = new Date(Date.now() + 7*24*60*60*1000);

    await prisma.refreshToken.create({
        data: {
            token,
            userId: user.id,
            expiresAt
        }
    });

    return token;
}

const registerUser = async(email, password) => {
    const user = await prisma.user.findUnique({ where: {email}});
    if(user) {
        const err = new Error('User already exists!');
        err.statusCode = 409;
        throw err;
    }

    const passwordHash = await hashPassword(password);

    const newUser = await prisma.user.create({
        data: {
            email,
            passwordHash
        },
        select: {
            id: true,
            email: true,
            createdAt: true
        }
    });

    return newUser;
}

const loginUser = async(email, password) => {
    const user = await prisma.user.findUnique({where: {email}});
    if(!user) {
        const err = new Error('Invalid email');
        err.statusCode = 401;
        throw err;
    }

    const isValid = await verifyPassword(password, user.hashPassword);
    if(!isValid) {
        const err = new Error('Invalid password');
        err.statusCode = 401;
        throw err;
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = await generateRefreshToken(user);

    return { accessToken, refreshToken, user: {id: user.id, email: user.email}};
};

module.exports = {
    hashPassword,
    verifyPassword,
    registerUser,
    loginUser
};