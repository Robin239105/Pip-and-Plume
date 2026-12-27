"use client";

import { redirect } from "next/navigation";
import { Account } from "./Account";
import { RequireUser } from "./RequireUser";
import { Visit } from "./Visit";

export const AccountPage = () => <RequireUser>{(user) => user.is_staff ? redirect("/staff") : <Account user={user} />}</RequireUser>;
export const VisitPage = ({ id }: { id: string }) => <RequireUser>{() => <Visit id={id} />}</RequireUser>;
