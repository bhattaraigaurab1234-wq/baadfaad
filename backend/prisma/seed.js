const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Baadfaad demo data...');
  const passwordHash = await bcrypt.hash('demo1234', 12);

  const siwani = await prisma.user.upsert({
    where: { email: 'siwani@baadfaad.demo' }, update: {},
    create: {
      id: 'usr-001', name: 'Siwani Khatri', email: 'siwani@baadfaad.demo',
      phone: '9841000001', passwordHash, gender: 'female',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Siwani&top=longHair&backgroundColor=ffdfbf'
    }
  });
  const gaurab = await prisma.user.upsert({
    where: { email: 'gaurab@baadfaad.demo' }, update: {},
    create: {
      id: 'usr-002', name: 'Gaurab Bhattarai', email: 'gaurab@baadfaad.demo',
      phone: '9841000002', passwordHash, gender: 'male',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Gaurab&top=shortHairShortFlat&backgroundColor=b6e3f4'
    }
  });
  const sneha = await prisma.user.upsert({
    where: { email: 'sneha@baadfaad.demo' }, update: {},
    create: {
      id: 'usr-003', name: 'Sneha Rai', email: 'sneha@baadfaad.demo',
      phone: '9841000003', passwordHash, gender: 'female',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sneha&top=longHair&backgroundColor=ffdfbf'
    }
  });

  // Groups
  const g1 = await prisma.group.upsert({ where:{id:'grp-001'}, update:{}, create:{id:'grp-001',name:'Pokhara Trip',description:'3-day trip',createdBy:siwani.id}});
  const g2 = await prisma.group.upsert({ where:{id:'grp-002'}, update:{}, create:{id:'grp-002',name:'Roommates - Lazimapat',description:'Monthly shared',createdBy:gaurab.id}});
  const g3 = await prisma.group.upsert({ where:{id:'grp-003'}, update:{}, create:{id:'grp-003',name:'Office Lunch',description:'Daily lunch',createdBy:siwani.id}});

  // Members
  for (const [gId, uId, role] of [
    ['grp-001',siwani.id,'admin'],['grp-001',gaurab.id,'member'],['grp-001',sneha.id,'member'],
    ['grp-002',gaurab.id,'admin'],['grp-002',siwani.id,'member'],['grp-002',sneha.id,'member'],
    ['grp-003',siwani.id,'admin'],['grp-003',gaurab.id,'member'],['grp-003',sneha.id,'member']
  ]) {
    await prisma.groupMember.upsert({
      where:{groupId_userId:{groupId:gId,userId:uId}}, update:{},
      create:{groupId:gId,userId:uId,role}
    });
  }

  // Expenses
  await prisma.expense.upsert({ where:{id:'exp-001'}, update:{}, create:{
    id:'exp-001',groupId:'grp-001',paidById:siwani.id,title:'Hotel Stay',totalAmount:9000,splitType:'equal',category:'accommodation',
    shares:{create:[{userId:siwani.id,shareAmount:3000},{userId:gaurab.id,shareAmount:3000},{userId:sneha.id,shareAmount:3000}]}
  }});
  await prisma.expense.upsert({ where:{id:'exp-002'}, update:{}, create:{
    id:'exp-002',groupId:'grp-001',paidById:gaurab.id,title:'Phewa Lake Boat',totalAmount:1500,splitType:'equal',category:'activities',
    shares:{create:[{userId:siwani.id,shareAmount:500},{userId:gaurab.id,shareAmount:500},{userId:sneha.id,shareAmount:500}]}
  }});
  await prisma.expense.upsert({ where:{id:'exp-003'}, update:{}, create:{
    id:'exp-003',groupId:'grp-001',paidById:siwani.id,title:'Dinner at Lakeside',totalAmount:4500,splitType:'percentage',category:'food',
    shares:{create:[{userId:siwani.id,shareAmount:1800,percentage:40},{userId:gaurab.id,shareAmount:1575,percentage:35},{userId:sneha.id,shareAmount:1125,percentage:25}]}
  }});
  await prisma.expense.upsert({ where:{id:'exp-004'}, update:{}, create:{
    id:'exp-004',groupId:'grp-002',paidById:gaurab.id,title:'October Rent',totalAmount:30000,splitType:'exact',category:'rent',
    shares:{create:[{userId:siwani.id,shareAmount:12000},{userId:gaurab.id,shareAmount:10000},{userId:sneha.id,shareAmount:8000}]}
  }});
  await prisma.expense.upsert({ where:{id:'exp-005'}, update:{}, create:{
    id:'exp-005',groupId:'grp-003',paidById:sneha.id,title:'Lunch - Bhojan Griha',totalAmount:2100,splitType:'equal',category:'food',
    shares:{create:[{userId:siwani.id,shareAmount:700},{userId:gaurab.id,shareAmount:700},{userId:sneha.id,shareAmount:700}]}
  }});

  // Balances
  try {
    await prisma.balance.createMany({ data:[
      {groupId:'grp-001',owerId:gaurab.id,oweeId:siwani.id,amount:4075},
      {groupId:'grp-001',owerId:sneha.id,oweeId:siwani.id,amount:3625},
      {groupId:'grp-001',owerId:siwani.id,oweeId:gaurab.id,amount:500},
      {groupId:'grp-002',owerId:siwani.id,oweeId:gaurab.id,amount:12000},
      {groupId:'grp-002',owerId:sneha.id,oweeId:gaurab.id,amount:8000},
      {groupId:'grp-003',owerId:siwani.id,oweeId:sneha.id,amount:700},
      {groupId:'grp-003',owerId:gaurab.id,oweeId:sneha.id,amount:700}
    ]});
  } catch {}

  // Sample messages
  try {
    await prisma.message.createMany({ data:[
      {groupId:'grp-001',userId:siwani.id,content:"Hey everyone! I booked the hotel 🏨"},
      {groupId:'grp-001',userId:gaurab.id,content:"Nice! How much was it?"},
      {groupId:'grp-001',userId:siwani.id,content:"Rs. 9000 for 2 nights. Added it to expenses"},
      {groupId:'grp-001',userId:sneha.id,content:"Thanks Siwani! Will settle up soon 🙏"},
    ]});
  } catch {}

  // Notifications
  try {
    await prisma.notification.createMany({ data:[
      {userId:gaurab.id,type:'expense_added',message:'Siwani added "Hotel Stay" — your share is Rs. 3,000',isRead:false,metadata:{groupId:'grp-001'}},
      {userId:sneha.id,type:'expense_added',message:'Siwani added "Dinner at Lakeside" — your share is Rs. 1,125',isRead:false,metadata:{groupId:'grp-001'}},
      {userId:siwani.id,type:'expense_added',message:'Gaurab added "Phewa Lake Boat" — your share is Rs. 500',isRead:true,metadata:{groupId:'grp-001'}},
      {userId:gaurab.id,type:'added_to_group',message:'Siwani added you to "Pokhara Trip"',isRead:true,metadata:{groupId:'grp-001'}},
    ]});
  } catch {}

  console.log('Seed complete!');
  console.log('Demo credentials:');
  console.log('  siwani@baadfaad.demo / demo1234');
  console.log('  gaurab@baadfaad.demo / demo1234');
  console.log('  sneha@baadfaad.demo  / demo1234');
}

main().catch(console.error).finally(() => prisma.$disconnect());
