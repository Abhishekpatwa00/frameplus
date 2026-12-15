"use client";

import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signup } from "../actions";

export default function SignUpPage() {
  async function signupUser(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    await signup(form);
  }

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <div>
        <img
          src="/logo.png"
          alt="FrameNote logo"
          className="w-[160px] h-16 object-cover"
        />
      </div>
      <div className="w-full flex justify-center">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle>Create your account</CardTitle>
            <CardDescription>
              Enter your details below to get started
            </CardDescription>
            <CardAction>
              <Button variant="link" render={<a href="/auth/signin" />}>
                Sign In
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            <form
              id="signup-form"
              onSubmit={signupUser}
              className="flex flex-col gap-4"
            >
              <div className="grid gap-1.5">
                <Label htmlFor="fullName">Name</Label>
                <Input
                  id="fullName"
                  name="fullName"
                  type="text"
                  placeholder="Alex Rivera"
                  autoComplete="name"
                  required
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="m@example.com"
                  autoComplete="email"
                  required
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
              </div>
            </form>
          </CardContent>
          <CardFooter className="flex-col gap-2">
            <Button type="submit" form="signup-form" className="w-full">
              Sign Up
            </Button>
            <Button type="button" variant="outline" className="w-full">
              Sign up with Google
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
