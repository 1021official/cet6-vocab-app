import { logoutAction } from "@/app/actions/auth";
import { SubmitButton } from "@/components/submit-button";

export function LogoutButton() {
  return (
    <form action={logoutAction}>
      <SubmitButton pendingLabel="正在退出...">退出登录</SubmitButton>
    </form>
  );
}
