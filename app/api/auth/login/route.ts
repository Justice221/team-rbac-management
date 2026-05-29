import {
  generateToken,
  hashPassword,
  verifyPassword,
  verifyToken,
} from "@/app/lib/auth";
import prisma from "@/app/lib/db";
import { Role } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    debugger;
    const { email, password } = await request.json();
    if (!email || !password) {
      return NextResponse.json(
        {
          error: "Email and password are required",
        },
        { status: 400 },
      );
    }

    const userFronDb = await prisma.user.findUnique({
      where: { email },
      include: { team: true },
    });

    if (!userFronDb) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 },
      );
    }

    const isValidPassword = await verifyPassword(password, userFronDb.password);

    if (!isValidPassword) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 },
      );
    }

    const token = generateToken(userFronDb.id);

    const response = NextResponse.json({
      user: {
        id: userFronDb.id,
        name: userFronDb.name,
        email: userFronDb.email,
        role: userFronDb.role,
        teamId: userFronDb.teamId,
        team: userFronDb.team,
        token,
      },
    });

    //Set Cookie
    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });
    return response;
  } catch (error) {
    console.error("Login Failed:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
