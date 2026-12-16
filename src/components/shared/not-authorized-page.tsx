import { Link } from "@tanstack/react-router";
import { FileQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";

export function NotAuthPage() {
	return (
		<div className="flex flex-col items-center justify-center px-4 text-center h-screen">
			<div className="max-w-md space-y-6">
				<FileQuestion className="mx-auto h-24 w-24 text-muted-foreground" />

				<div className="space-y-2">
					<h1 className="font-bold text-4xl tracking-tight">Not Authorized</h1>
					<p className="text-muted-foreground">
						Sorry, we couldn&apos;t display the page you&apos;re looking for.
						You do not have necessary access for this.
					</p>
				</div>

				<div className="flex flex-col justify-center gap-2 sm:flex-row">
					<Button asChild>
						<Link to="/">Return home</Link>
					</Button>
				</div>
			</div>
		</div>
	);
}
