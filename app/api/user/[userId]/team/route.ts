import { checkUserPermissions, getCurrentUser } from "@/app/lib/auth";
import prisma from "@/app/lib/db";
import { Role } from "@/app/types";
import { NextRequest, NextResponse } from "next/server";

export async function PATCH(
  request: NextRequest,
  context: {
    params: Promise<{
      userId: string;
    }>;
  },
) {
  try {
    const { userId } = await context.params;
    const user = await getCurrentUser();

    if (!user || !checkUserPermissions(user, Role.ADMIN)) {
      return NextResponse.json(
        {
          error: "You are not authenticated",
        },
        {
          status: 401,
        },
      );
    }
    const { teamId } = await request.json();

    if (teamId) {
      const team = await prisma.team.findUnique({
        where: {
          id: teamId,
        },
      });

      if (!team) {
        return NextResponse.json(
          {
            error: "Team Not Found",
          },
          {
            status: 404,
          },
        );
      }

      //Update user team
      const updatedUser = await prisma.user.update({
        where: {
          id: userId,
        },
        data: {
          teamId,
        },
        include: {
          team: true,
        },
      });
      return NextResponse.json({
        user: updatedUser,
        message: "User assigned to team successfully",
      });
    } else {
      // Remove user from team
      const updatedUser = await prisma.user.update({
        where: {
          id: userId,
        },
        data: {
          teamId: null,
        },
        include: {
          team: true,
        },
      });
      return NextResponse.json({
        user: updatedUser,
        message: "User removed from team successfully",
      });
    }
  } catch (error) {
    console.error("Error updating user team:", error);
    return NextResponse.json(
      {
        error: "Internal Server Error, Something went wrong",
      },
      {
        status: 500,
      },
    );
  }
}
