"use client";

import { useAuth } from "@/lib/auth-context";

export default function ProfilePage() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <div>
      <h1 className="text-2xl font-bold">Profile</h1>
      <div className="card mt-6 divide-y divide-gray-100 dark:divide-gray-800">
        <div className="flex justify-between p-4 text-sm"><span className="text-gray-500">Name</span><span className="font-medium">{user.name}</span></div>
        <div className="flex justify-between p-4 text-sm"><span className="text-gray-500">Email</span><span className="font-medium">{user.email}</span></div>
        <div className="flex justify-between p-4 text-sm"><span className="text-gray-500">Role</span><span className="font-medium">{user.role}</span></div>
        <div className="flex justify-between p-4 text-sm">
          <span className="text-gray-500">Email verified</span>
          <span className={`font-medium ${user.emailVerified ? "text-green-600" : "text-amber-600"}`}>
            {user.emailVerified ? "Verified" : "Pending verification"}
          </span>
        </div>
      </div>
    </div>
  );
}
