# Prisma 관리 컨벤션

## 📁 폴더 구조
```
prisma/
├── schema.prisma     # 데이터베이스 스키마 정의
├── seed.ts          # 초기 데이터 시드 스크립트
├── migrations/      # 마이그레이션 파일들 (자동 생성)
└── README.md        # 이 문서
```

## 🗄️ 스키마 관리 규칙

### 1. 모델 명명 규칙
- **모델명**: PascalCase (예: `User`, `UserProfile`)
- **필드명**: camelCase (예: `firstName`, `createdAt`)
- **테이블명**: snake_case로 매핑 (예: `@@map("user_profiles")`)

```prisma
model UserProfile {
  id        String @id @default(cuid())
  firstName String
  lastName  String

  @@map("user_profiles")
}
```

### 2. 필수 필드 규칙
모든 모델은 다음 필드를 포함해야 합니다:
```prisma
model ExampleModel {
  id        String   @id @default(cuid())
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@map("example_models")
}
```

### 3. Enum 정의 규칙
- **Enum명**: PascalCase
- **값**: UPPER_SNAKE_CASE
- 주석으로 설명 추가

```prisma
enum UserRole {
  ADMIN    // 관리자
  USER     // 일반 사용자
  GUEST    // 게스트
}
```

### 4. 관계 정의 규칙
```prisma
model User {
  id    String @id @default(cuid())
  posts Post[]  // 일대다: 복수형

  @@map("users")
}

model Post {
  id       String @id @default(cuid())
  authorId String
  author   User   @relation(fields: [authorId], references: [id], onDelete: Cascade)

  @@map("posts")
}
```

## 🔄 데이터베이스 작업 명령어

### 개발 중 스키마 변경
```bash
# 스키마 변경사항을 데이터베이스에 반영 (개발용)
npx prisma db push

# 기존 데이터베이스에서 스키마 가져오기
npx prisma db pull

# Prisma Client 재생성
npx prisma generate
```

### 프로덕션 마이그레이션
```bash
# 마이그레이션 파일 생성
npx prisma migrate dev --name describe_your_change

# 프로덕션 마이그레이션 실행
npx prisma migrate deploy
```

### 데이터 시드
```bash
# 시드 데이터 실행
npx prisma db seed

# 시드 스크립트: prisma/seed.ts
```

## 🛠️ 개발 워크플로우

### 1. 새 모델 추가
1. `schema.prisma`에 모델 정의
2. `npx prisma db push` 실행
3. 필요시 `seed.ts`에 초기 데이터 추가

### 2. 기존 모델 수정
1. `schema.prisma` 수정
2. 데이터 손실 가능성 확인
3. `npx prisma db push` 또는 `npx prisma migrate dev` 실행

### 3. 환경별 관리
- **개발환경**: `db push` 사용 (빠른 프로토타이핑)
- **프로덕션**: `migrate` 사용 (버전 관리)

## 📝 스키마 작성 가이드라인

### 필드 타입 가이드
```prisma
model Example {
  // ID 필드
  id        String   @id @default(cuid())

  // 문자열
  name      String               // 필수
  bio       String?              // 선택적

  // 숫자
  age       Int
  score     Float

  // 불리언
  isActive  Boolean  @default(true)

  // 날짜
  birthDate DateTime?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  // Enum
  role      UserRole @default(USER)

  @@map("examples")
}
```

### 인덱스 설정
```prisma
model User {
  id    String @id @default(cuid())
  email String @unique           // 유니크 인덱스
  name  String

  @@index([name])                // 단일 인덱스
  @@index([name, email])         // 복합 인덱스
  @@map("users")
}
```

## 🔒 보안 고려사항

### 1. 민감한 데이터
```prisma
// ❌ 비밀번호는 Prisma에 저장하지 않음 (Supabase Auth 사용)
// ❌ API 키나 토큰은 별도 관리

// ✅ 사용자 정보만 저장
model User {
  id          String @id @default(cuid())
  email       String @unique
  name        String?
  // password 필드 없음 - Supabase가 관리
}
```

### 2. 데이터 삭제 정책
```prisma
model Post {
  id       String @id @default(cuid())
  authorId String
  author   User   @relation(fields: [authorId], references: [id], onDelete: Cascade)
  //                                                           ^^^^^^^^^
  //                                                           부모 삭제시 자동 삭제
}
```

## 🧪 테스트 데이터 관리

### seed.ts 예시
```typescript
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // 테스트 사용자 생성
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      name: '관리자',
      role: 'ADMIN',
    },
  })

  console.log('✅ 시드 데이터 생성 완료')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
```

## 🔄 환경 변수 설정

### .env 파일
```env
# Database
DATABASE_URL="postgresql://user:password@host:port/database?pgbouncer=true"
DIRECT_URL="postgresql://user:password@host:port/database"

# Supabase
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
```

## 🚨 주의사항

### 1. 데이터 손실 방지
- `db push --accept-data-loss` 사용 시 주의
- 프로덕션에서는 반드시 마이그레이션 사용
- 백업 후 스키마 변경

### 2. 성능 고려사항
- 자주 조회되는 필드에 인덱스 설정
- 관계 설정 시 성능 영향 고려
- 쿼리 로그 모니터링

### 3. 팀 협업
- 스키마 변경 시 팀원들과 소통
- 마이그레이션 파일은 버전 관리에 포함
- 컨벤션 준수로 일관성 유지

---

📚 **참고 자료**
- [Prisma 공식 문서](https://www.prisma.io/docs)
- [Supabase + Prisma 가이드](https://supabase.com/docs/guides/integrations/prisma)