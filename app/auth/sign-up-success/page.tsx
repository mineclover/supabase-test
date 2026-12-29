import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function Page() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">
                회원가입이 완료되었습니다!
              </CardTitle>
              <CardDescription>이메일을 확인해주세요</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  회원가입이 성공적으로 완료되었습니다. 계정을 활성화하려면
                  이메일을 확인하여 인증을 완료해주세요.
                </p>
                <div className="flex flex-col gap-2">
                  <Link href="/" className="w-full">
                    <Button variant="default" className="w-full">
                      홈으로 돌아가기
                    </Button>
                  </Link>
                  <Link href="/auth/login" className="w-full">
                    <Button variant="outline" className="w-full">
                      로그인 페이지로 이동
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
