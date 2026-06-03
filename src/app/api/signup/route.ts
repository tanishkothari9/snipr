import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server";
import bcrypt from "bcrypt";

export async function POST(req:Request){
    try{
        const {name,email,password} = await req.json();
        if(!email || !password){
            return NextResponse.json({error: "Email and password are required."}, {status: 400});
        }
        const existingUser = await prisma.user.findUnique({where : {email}});
        if(existingUser){
            return NextResponse.json(
                {error : "User already exists."},
                {status : 409}
            )
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await prisma.user.create({
            data : {name, email, password: hashedPassword},
        });
        return NextResponse.json({
            success : true,
            message: "User registered successfully",
            user: {id: user.id, email: user.email},
        });
    }catch(error){
        console.error("Signup error", error);
        return NextResponse.json({error: "Internal server error"}, {status : 500});
    }
}




