import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // 기본 역할 생성
  const roles = await Promise.all([
    prisma.role.upsert({
      where: { name: 'admin' },
      update: {},
      create: {
        name: 'admin',
        description: '시스템 관리자 - 모든 권한',
      },
    }),
    prisma.role.upsert({
      where: { name: 'manager' },
      update: {},
      create: {
        name: 'manager',
        description: '관리자 - 사용자 관리 제외한 모든 권한',
      },
    }),
    prisma.role.upsert({
      where: { name: 'editor' },
      update: {},
      create: {
        name: 'editor',
        description: '편집자 - 콘텐츠 생성 및 편집 권한',
      },
    }),
    prisma.role.upsert({
      where: { name: 'user' },
      update: {},
      create: {
        name: 'user',
        description: '일반 사용자 - 기본적인 읽기/쓰기 권한',
      },
    }),
    prisma.role.upsert({
      where: { name: 'guest' },
      update: {},
      create: {
        name: 'guest',
        description: '게스트 - 읽기 전용 권한',
      },
    }),
  ])

  console.log('✅ 역할 생성 완료:', roles.map(r => r.name))

  // 기본 권한 생성
  const permissions = await Promise.all([
    // 사용자 관리 권한
    prisma.permission.upsert({
      where: { name: 'user:create' },
      update: {},
      create: {
        name: 'user:create',
        description: '사용자 생성',
        resource: 'user',
        action: 'create',
      },
    }),
    prisma.permission.upsert({
      where: { name: 'user:read' },
      update: {},
      create: {
        name: 'user:read',
        description: '사용자 조회',
        resource: 'user',
        action: 'read',
      },
    }),
    prisma.permission.upsert({
      where: { name: 'user:update' },
      update: {},
      create: {
        name: 'user:update',
        description: '사용자 수정',
        resource: 'user',
        action: 'update',
      },
    }),
    prisma.permission.upsert({
      where: { name: 'user:delete' },
      update: {},
      create: {
        name: 'user:delete',
        description: '사용자 삭제',
        resource: 'user',
        action: 'delete',
      },
    }),

    // 게시글 관리 권한
    prisma.permission.upsert({
      where: { name: 'post:create' },
      update: {},
      create: {
        name: 'post:create',
        description: '게시글 작성',
        resource: 'post',
        action: 'create',
      },
    }),
    prisma.permission.upsert({
      where: { name: 'post:read' },
      update: {},
      create: {
        name: 'post:read',
        description: '게시글 조회',
        resource: 'post',
        action: 'read',
      },
    }),
    prisma.permission.upsert({
      where: { name: 'post:update' },
      update: {},
      create: {
        name: 'post:update',
        description: '게시글 수정',
        resource: 'post',
        action: 'update',
      },
    }),
    prisma.permission.upsert({
      where: { name: 'post:delete' },
      update: {},
      create: {
        name: 'post:delete',
        description: '게시글 삭제',
        resource: 'post',
        action: 'delete',
      },
    }),

    // 댓글 관리 권한
    prisma.permission.upsert({
      where: { name: 'comment:create' },
      update: {},
      create: {
        name: 'comment:create',
        description: '댓글 작성',
        resource: 'comment',
        action: 'create',
      },
    }),
    prisma.permission.upsert({
      where: { name: 'comment:read' },
      update: {},
      create: {
        name: 'comment:read',
        description: '댓글 조회',
        resource: 'comment',
        action: 'read',
      },
    }),
    prisma.permission.upsert({
      where: { name: 'comment:update' },
      update: {},
      create: {
        name: 'comment:update',
        description: '댓글 수정',
        resource: 'comment',
        action: 'update',
      },
    }),
    prisma.permission.upsert({
      where: { name: 'comment:delete' },
      update: {},
      create: {
        name: 'comment:delete',
        description: '댓글 삭제',
        resource: 'comment',
        action: 'delete',
      },
    }),
  ])

  console.log('✅ 권한 생성 완료:', permissions.map(p => p.name))

  // 역할별 권한 할당
  const adminRole = roles.find(r => r.name === 'admin')!
  const managerRole = roles.find(r => r.name === 'manager')!
  const editorRole = roles.find(r => r.name === 'editor')!
  const userRole = roles.find(r => r.name === 'user')!
  const guestRole = roles.find(r => r.name === 'guest')!

  // ADMIN: 모든 권한
  for (const permission of permissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: adminRole.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleId: adminRole.id,
        permissionId: permission.id,
      },
    })
  }

  // MANAGER: 사용자 생성/삭제 제외한 모든 권한
  const managerPermissions = permissions.filter(p =>
    !['user:create', 'user:delete'].includes(p.name)
  )
  for (const permission of managerPermissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: managerRole.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleId: managerRole.id,
        permissionId: permission.id,
      },
    })
  }

  // EDITOR: 게시글과 댓글 관련 권한
  const editorPermissions = permissions.filter(p =>
    p.resource === 'post' || p.resource === 'comment' || p.name === 'user:read'
  )
  for (const permission of editorPermissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: editorRole.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleId: editorRole.id,
        permissionId: permission.id,
      },
    })
  }

  // USER: 기본 사용자 권한 (자신의 글과 댓글)
  const userPermissions = permissions.filter(p =>
    ['user:read', 'post:create', 'post:read', 'post:update', 'comment:create', 'comment:read', 'comment:update'].includes(p.name)
  )
  for (const permission of userPermissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: userRole.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleId: userRole.id,
        permissionId: permission.id,
      },
    })
  }

  // GUEST: 읽기 전용 권한
  const guestPermissions = permissions.filter(p =>
    ['user:read', 'post:read', 'comment:read'].includes(p.name)
  )
  for (const permission of guestPermissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: guestRole.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleId: guestRole.id,
        permissionId: permission.id,
      },
    })
  }

  console.log('✅ 역할별 권한 할당 완료')
}

main()
  .then(async () => {
    await prisma.$disconnect()
    console.log('🎉 시드 데이터 생성 완료!')
  })
  .catch(async (e) => {
    console.error('❌ 시드 실행 중 오류:', e)
    await prisma.$disconnect()
    process.exit(1)
  })