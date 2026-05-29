"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/app/provider/AuthProvider";
import { apiClient } from "@/app/lib/apiClient";
import { Role, User, Team } from "@/app/types";

export default function DashboardPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [teamFilter, setTeamFilter] = useState("");
  
  // Modifying states
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);
  const [updateError, setUpdateError] = useState<string | null>(null);

  // Load initial data
  const fetchData = async () => {
    setIsLoading(true);
    try {
      if (user?.role === Role.ADMIN || user?.role === Role.MANAGER) {
        const usersRes = await apiClient.getUsers() as unknown as { users: User[] };
        if (usersRes?.users) {
          setUsers(usersRes.users);
        }
      }
      
      const teamsRes = await apiClient.getTeams() as unknown as { teams: Team[] };
      if (teamsRes?.teams) {
        setTeams(teamsRes.teams);
      }
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  // Actions
  const handleRoleChange = async (userId: string, newRole: Role) => {
    setUpdatingUserId(userId);
    setUpdateError(null);
    try {
      await apiClient.updateUserRole(userId, newRole);
      // Refresh
      await fetchData();
    } catch (err: unknown) {
      console.error(err);
      setUpdateError(err instanceof Error ? err.message : "Failed to update role");
    } finally {
      setUpdatingUserId(null);
    }
  };

  const handleTeamChange = async (userId: string, teamId: string | null) => {
    setUpdatingUserId(userId);
    setUpdateError(null);
    try {
      await apiClient.assignUserToTeam(userId, teamId);
      // Refresh
      await fetchData();
    } catch (err: unknown) {
      console.error(err);
      setUpdateError(err instanceof Error ? err.message : "Failed to assign team");
    } finally {
      setUpdatingUserId(null);
    }
  };

  if (!user) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-purple-500" />
      </div>
    );
  }

  // Filter users for directory
  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter ? u.role === roleFilter : true;
    const matchesTeam = teamFilter ? u.teamId === teamFilter : true;
    return matchesSearch && matchesRole && matchesTeam;
  });

  // Role details
  const roleColors: Record<Role, { text: string; bg: string; border: string; glow: string }> = {
    [Role.ADMIN]: {
      text: "text-purple-400",
      bg: "bg-purple-950/40",
      border: "border-purple-500/30",
      glow: "shadow-[0_0_15px_rgba(168,85,247,0.15)]",
    },
    [Role.MANAGER]: {
      text: "text-blue-400",
      bg: "bg-blue-950/40",
      border: "border-blue-500/30",
      glow: "shadow-[0_0_15px_rgba(59,130,246,0.15)]",
    },
    [Role.USER]: {
      text: "text-emerald-400",
      bg: "bg-emerald-950/40",
      border: "border-emerald-500/30",
      glow: "shadow-[0_0_15px_rgba(16,185,129,0.15)]",
    },
    [Role.GUEST]: {
      text: "text-amber-400",
      bg: "bg-amber-950/40",
      border: "border-amber-500/30",
      glow: "shadow-[0_0_15px_rgba(245,158,11,0.15)]",
    },
  };

  const userTheme = roleColors[user.role as Role] || roleColors[Role.GUEST];

  // Managers's team roster
  const managerTeam = teams.find((t) => t.id === user.teamId);
  const teamMembers = users.filter((u) => u.teamId === user.teamId);

  return (
    <div className="space-y-8 animate-fade-in max-w-6xl mx-auto px-4">
      {/* Top Banner Profile Summary */}
      <div className={`relative overflow-hidden rounded-2xl bg-slate-900/60 backdrop-blur-xl border border-slate-800 p-8 shadow-xl ${userTheme.glow}`}>
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-purple-500/5 to-blue-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-white tracking-tight">{user.name}</h1>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider border ${userTheme.bg} ${userTheme.text} ${userTheme.border}`}>
                {user.role}
              </span>
            </div>
            <p className="text-slate-400 text-sm mt-1">{user.email}</p>
            {user.team && (
              <p className="text-slate-500 text-xs mt-2 flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                Assigned Team: <span className="text-slate-300 font-medium">{user.team.name}</span>
              </p>
            )}
          </div>
          
          <div className="text-left md:text-right bg-slate-950/40 p-4 border border-slate-800/80 rounded-xl">
            <span className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">System Level Access</span>
            <div className="text-lg font-bold text-slate-200 mt-1">
              {user.role === Role.ADMIN ? "Level 3 - System Root" : 
               user.role === Role.MANAGER ? "Level 2 - Team Lead" : 
               user.role === Role.USER ? "Level 1 - Active Core" : "Level 0 - Read Only Guest"}
            </div>
          </div>
        </div>
      </div>

      {updateError && (
        <div className="bg-red-950/40 border border-red-500/30 text-red-300 text-sm p-4 rounded-xl flex items-center gap-3">
          <svg className="w-5 h-5 flex-shrink-0 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span>Error: {updateError}</span>
        </div>
      )}

      {/* ADMIN VIEW */}
      {user.role === Role.ADMIN && (
        <div className="space-y-6">
          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-xl shadow-lg hover:border-purple-500/20 transition-all group">
              <span className="text-slate-500 text-xs uppercase tracking-wider">Total Users Registered</span>
              <div className="text-3xl font-extrabold text-white mt-2 group-hover:text-purple-400 transition-colors">{users.length}</div>
            </div>
            <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-xl shadow-lg hover:border-blue-500/20 transition-all group">
              <span className="text-slate-500 text-xs uppercase tracking-wider">Active Teams</span>
              <div className="text-3xl font-extrabold text-white mt-2 group-hover:text-blue-400 transition-colors">{teams.length}</div>
            </div>
            <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-xl shadow-lg hover:border-emerald-500/20 transition-all group">
              <span className="text-slate-500 text-xs uppercase tracking-wider">Role Hierarchy Status</span>
              <div className="text-3xl font-extrabold text-white mt-2 group-hover:text-emerald-400 transition-colors">RBAC Enabled</div>
            </div>
          </div>

          {/* User Directory Management Container */}
          <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
            <div className="p-6 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-white">System User Directory</h3>
                <p className="text-slate-400 text-xs mt-0.5">Control access roles and team assignments across the workspace</p>
              </div>

              {/* Filters */}
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="text"
                  placeholder="Search user..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-slate-950 text-slate-100 placeholder-slate-500 border border-slate-800 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-purple-500 transition-all w-44"
                />

                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="bg-slate-950 text-slate-300 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-purple-500 transition-all"
                >
                  <option value="">All Roles</option>
                  <option value={Role.ADMIN}>ADMIN</option>
                  <option value={Role.MANAGER}>MANAGER</option>
                  <option value={Role.USER}>USER</option>
                  <option value={Role.GUEST}>GUEST</option>
                </select>

                <select
                  value={teamFilter}
                  onChange={(e) => setTeamFilter(e.target.value)}
                  className="bg-slate-950 text-slate-300 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-purple-500 transition-all"
                >
                  <option value="">All Teams</option>
                  <option value="none">No Team Assigned</option>
                  {teams.map((t) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {isLoading ? (
              <div className="p-12 text-center text-slate-500 text-sm">
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5 text-purple-500" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Syncing Database...
                </span>
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="p-12 text-center text-slate-500 text-sm">
                No users matching search conditions found.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-950/60 text-slate-400 font-semibold border-b border-slate-800 uppercase tracking-wider">
                      <th className="px-6 py-4">User Details</th>
                      <th className="px-6 py-4">System Role</th>
                      <th className="px-6 py-4">Assigned Team</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {filteredUsers.map((u) => {
                      const uTheme = roleColors[u.role as Role] || roleColors[Role.GUEST];
                      const isCurrentUser = u.id === user.id;
                      
                      return (
                        <tr key={u.id} className="hover:bg-slate-800/30 transition-colors">
                          <td className="px-6 py-4">
                            <div className="font-semibold text-slate-200 flex items-center gap-2">
                              {u.name}
                              {isCurrentUser && (
                                <span className="bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded text-[9px] uppercase font-bold border border-slate-700">
                                  You
                                </span>
                              )}
                            </div>
                            <div className="text-slate-500 text-[10px] mt-0.5">{u.email}</div>
                          </td>
                          <td className="px-6 py-4">
                            {isCurrentUser ? (
                              <span className={`px-2 py-0.5 rounded-full font-bold uppercase tracking-wider text-[10px] border ${uTheme.bg} ${uTheme.text} ${uTheme.border}`}>
                                {u.role}
                              </span>
                            ) : (
                              <select
                                disabled={updatingUserId === u.id}
                                value={u.role}
                                onChange={(e) => handleRoleChange(u.id, e.target.value as Role)}
                                className={`bg-slate-950 text-slate-200 border rounded-lg px-2 py-1 focus:outline-none transition-all disabled:opacity-50 text-[10px] font-semibold border-slate-800`}
                              >
                                <option value={Role.USER}>USER</option>
                                <option value={Role.MANAGER}>MANAGER</option>
                                <option value={Role.GUEST}>GUEST</option>
                              </select>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            {isCurrentUser ? (
                              <span className="text-slate-400">{u.team?.name || "Not Assigned"}</span>
                            ) : (
                              <select
                                disabled={updatingUserId === u.id}
                                value={u.teamId || ""}
                                onChange={(e) => handleTeamChange(u.id, e.target.value ? e.target.value : null)}
                                className="bg-slate-950 text-slate-200 border border-slate-800 rounded-lg px-2 py-1 text-[10px] focus:outline-none transition-all disabled:opacity-50"
                              >
                                <option value="">No Team Assigned</option>
                                {teams.map((t) => (
                                  <option key={t.id} value={t.id}>{t.name}</option>
                                ))}
                              </select>
                            )}
                          </td>
                          <td className="px-6 py-4 text-right">
                            {updatingUserId === u.id ? (
                              <svg className="animate-spin h-4.5 w-4.5 text-purple-500 inline-block" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                              </svg>
                            ) : (
                              <span className="text-[10px] text-slate-500 italic">Managed</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MANAGER VIEW */}
      {user.role === Role.MANAGER && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Team Profile details */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
              <div>
                <span className="text-[10px] text-purple-400 font-semibold uppercase tracking-wider">Manager Workspace</span>
                <h3 className="text-xl font-bold text-white mt-1">
                  {managerTeam ? managerTeam.name : "Unassigned Team Workspace"}
                </h3>
                <p className="text-slate-400 text-xs mt-1">
                  {managerTeam ? managerTeam.description : "You are currently registered as a manager but not assigned to any specific team. Please request an admin to assign your team workspace."}
                </p>
              </div>

              {managerTeam && (
                <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4 space-y-3">
                  <div>
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block">Team Invite Code</span>
                    <span className="text-base font-extrabold text-blue-400 uppercase font-mono mt-0.5 block tracking-wider">
                      {managerTeam.code}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500">
                    New users can input this code during registration to join this team roster immediately.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Team Roster Grid */}
          <div className="lg:col-span-2 bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center">
              <div>
                <h3 className="text-base font-bold text-white">Team Roster</h3>
                <p className="text-slate-400 text-xs mt-0.5">List of colleagues and staff assigned under your workspace</p>
              </div>
              <span className="bg-blue-950/60 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded text-[10px] font-bold">
                {teamMembers.length} Members
              </span>
            </div>

            {isLoading ? (
              <div className="p-12 text-center text-slate-500 text-sm">
                Loading roster...
              </div>
            ) : teamMembers.length === 0 ? (
              <div className="p-12 text-center text-slate-500 text-sm">
                No members found in your team.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-950/60 text-slate-400 border-b border-slate-800 font-semibold uppercase tracking-wider">
                      <th className="px-6 py-4">Name / Contact</th>
                      <th className="px-6 py-4">Access Role</th>
                      <th className="px-6 py-4 text-right">Team Scope</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {teamMembers.map((u) => {
                      const uTheme = roleColors[u.role as Role] || roleColors[Role.GUEST];
                      return (
                        <tr key={u.id} className="hover:bg-slate-800/30 transition-colors">
                          <td className="px-6 py-4">
                            <div className="font-semibold text-slate-200">{u.name}</div>
                            <div className="text-slate-500 text-[10px] mt-0.5">{u.email}</div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-0.5 rounded-full text-[9px] uppercase font-bold border ${uTheme.bg} ${uTheme.text} ${uTheme.border}`}>
                              {u.role}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right text-slate-400">
                            {managerTeam?.name || "Global Scope"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* USER VIEW */}
      {user.role === Role.USER && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* User profile */}
          <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
            <div>
              <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">User Account Profile</span>
              <h3 className="text-xl font-bold text-white mt-1">My Dashboard</h3>
              <p className="text-slate-400 text-xs mt-1">Review your core profile detail, credentials and metadata</p>
            </div>
            
            <div className="divide-y divide-slate-800">
              <div className="py-3 flex justify-between">
                <span className="text-slate-500 text-xs">Full Name</span>
                <span className="text-slate-200 text-xs font-semibold">{user.name}</span>
              </div>
              <div className="py-3 flex justify-between">
                <span className="text-slate-500 text-xs">Email Address</span>
                <span className="text-slate-200 text-xs font-semibold">{user.email}</span>
              </div>
              <div className="py-3 flex justify-between">
                <span className="text-slate-500 text-xs">Account Scope</span>
                <span className="text-emerald-400 text-xs font-semibold uppercase">{user.role}</span>
              </div>
            </div>
          </div>

          {/* Team Profile details */}
          <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between min-h-[300px]">
            {user.team ? (
              <div className="space-y-4">
                <div>
                  <span className="text-[10px] text-blue-400 font-bold uppercase tracking-wider">My Workspace Team</span>
                  <h3 className="text-xl font-bold text-white mt-1">{user.team.name}</h3>
                  <p className="text-slate-400 text-xs mt-1">{user.team.description || "Active Workspace Team member"}</p>
                </div>
                
                <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4 mt-2">
                  <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block">Team Referral Invite Code</span>
                  <span className="text-base font-extrabold text-blue-400 uppercase font-mono mt-0.5 block tracking-wider">
                    {user.team.code}
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center my-auto p-4 space-y-4">
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-2xl text-slate-500 shadow-md">
                  <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-300">No Assigned Team Workspace</h4>
                  <p className="text-slate-500 text-xs mt-1 max-w-xs">
                    You currently have an active user account but have not been assigned to a team roster.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* GUEST VIEW */}
      {user.role === Role.GUEST && (
        <div className="space-y-8">
          {/* Guest welcome */}
          <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl p-8 shadow-xl text-center max-w-2xl mx-auto space-y-5">
            <div className="p-4 bg-amber-950/20 border border-amber-500/20 rounded-full w-16 h-16 flex items-center justify-center mx-auto text-amber-400">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            
            <div className="space-y-2">
              <h3 className="text-lg font-bold text-white">Pending Account Verification</h3>
              <p className="text-slate-400 text-xs max-w-md mx-auto">
                Welcome to Team Access Control! Your account is active, but currently has a <strong className="text-amber-400">GUEST</strong> role.
              </p>
              <p className="text-slate-500 text-xs max-w-md mx-auto mt-1">
                To start accessing team rosters and dashboards, please contact your workspace administrator to upgrade your role assignment.
              </p>
            </div>
          </div>

          {/* Directory of Teams for Guests */}
          <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl shadow-xl p-6">
            <div className="mb-6">
              <h3 className="text-base font-bold text-white">Available Workspace Teams</h3>
              <p className="text-slate-400 text-xs mt-0.5">Contact the managers of these teams to join their workspace roster using their team code</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {teams.map((t) => (
                <div key={t.id} className="bg-slate-950/60 border border-slate-800/80 p-5 rounded-xl flex flex-col justify-between space-y-3">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-200">{t.name}</h4>
                    <p className="text-slate-500 text-xs mt-1">{t.description || "Workspace Team"}</p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Referral Code</span>
                    <span className="text-xs font-bold text-blue-400 uppercase font-mono tracking-wider">{t.code}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
