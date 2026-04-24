import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { proposeSkillChange } from "@/lib/api";
import { notify } from "@/lib/notifications";
import type { LocalSkill } from "@/lib/types";
import { Loader2, Send, X } from "lucide-react";
import { useEffect, useState } from "react";

interface ProposeDialogProps {
	skill: LocalSkill;
	org: string;
	onClose: () => void;
	onSubmitted: () => void;
}

export function ProposeDialog({ skill, org, onClose, onSubmitted }: ProposeDialogProps) {
	const [title, setTitle] = useState("");
	const [intent, setIntent] = useState("");
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		const handler = (e: KeyboardEvent) => {
			if (e.key === "Escape") onClose();
		};
		window.addEventListener("keydown", handler);
		return () => window.removeEventListener("keydown", handler);
	}, [onClose]);

	const handleSubmit = async () => {
		setLoading(true);
		setError(null);
		try {
			const proposal = await proposeSkillChange({
				org,
				dirPath: skill.path,
				title: title.trim(),
				intent: intent.trim(),
			});
			notify("Proposal submitted", `${skill.name} · ${proposal.status}`);
			onSubmitted();
		} catch (e) {
			const msg = typeof e === "string" ? e : "Proposal failed";
			setError(msg);
			notify("Proposal failed", msg);
		} finally {
			setLoading(false);
		}
	};

	const canSubmit = title.trim().length >= 3 && intent.trim().length >= 3 && !loading;

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center">
			<div className="absolute inset-0 bg-black/50" onClick={onClose} onKeyDown={undefined} />

			<div className="relative z-10 w-full max-w-md rounded-xl border bg-card p-6 shadow-lg space-y-4">
				<div className="flex items-center justify-between">
					<h2 className="text-base font-semibold">Propose Change</h2>
					<Button variant="ghost" size="icon" onClick={onClose} className="size-7">
						<X className="size-4" />
					</Button>
				</div>

				<div className="rounded-lg border p-3 space-y-1">
					<div className="flex items-center gap-2">
						<span className="text-sm font-medium">{skill.name}</span>
						<Badge variant="secondary">{skill.version}</Badge>
					</div>
					<p className="text-xs text-muted-foreground/60 font-mono truncate">{skill.path}</p>
				</div>

				<div className="space-y-1.5">
					<Label htmlFor="proposal-title">Title</Label>
					<Input
						id="proposal-title"
						value={title}
						onChange={(e) => {
							setTitle(e.target.value);
							setError(null);
						}}
						placeholder="Clarify retry behavior"
					/>
				</div>

				<div className="space-y-1.5">
					<Label htmlFor="proposal-intent">Intent</Label>
					<textarea
						id="proposal-intent"
						value={intent}
						onChange={(e) => {
							setIntent(e.target.value);
							setError(null);
						}}
						placeholder="Explain what changed and why."
						className="flex min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-50"
					/>
				</div>

				{error && (
					<div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3">
						<p className="text-sm text-destructive">{error}</p>
					</div>
				)}

				<div className="flex justify-end gap-3 pt-1">
					<Button variant="outline" size="sm" onClick={onClose} disabled={loading}>
						Cancel
					</Button>
					<Button size="sm" onClick={handleSubmit} disabled={!canSubmit}>
						{loading ? <Loader2 className="size-3.5 animate-spin" /> : <Send className="size-3.5" />}
						Submit
					</Button>
				</div>
			</div>
		</div>
	);
}
