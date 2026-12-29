import { InfoIcon } from "lucide-react";
import { FetchDataSteps } from "@/components/tutorial/fetch-data-steps";
import { LogoutButton } from "@/components/logout-button";
import { requireAuth } from "@/lib/auth";

export default async function ProtectedPage() {
  const user = await requireAuth();

  return (
    <div className="flex-1 w-full flex flex-col gap-12">
      <div className="w-full">
        <div className="bg-accent text-sm p-3 px-5 rounded-md text-foreground flex gap-3 items-center">
          <InfoIcon size="16" strokeWidth={2} />
          This is a protected page that you can only see as an authenticated
          user
        </div>
      </div>
      <div className="flex flex-col gap-2 items-start">
        <div className="flex justify-between items-center w-full">
          <h2 className="font-bold text-2xl mb-4">사용자 정보</h2>
          <LogoutButton />
        </div>
        <div className="space-y-2">
          <p><strong>이메일:</strong> {user.email}</p>
          <p><strong>이름:</strong> {user.dbUser.name || '이름 없음'}</p>
          <p><strong>가입일:</strong> {new Date(user.dbUser.createdAt).toLocaleDateString('ko-KR')}</p>
        </div>
        <details className="mt-4">
          <summary className="cursor-pointer font-medium">전체 사용자 데이터 보기</summary>
          <pre className="text-xs font-mono p-3 rounded border max-h-32 overflow-auto mt-2">
            {JSON.stringify({ supabaseUser: user, dbUser: user.dbUser }, null, 2)}
          </pre>
        </details>
      </div>
      <div>
        <h2 className="font-bold text-2xl mb-4">Next steps</h2>
        <FetchDataSteps />
      </div>
    </div>
  );
}
