import prisma from '../../prisma/client.js';

export const getAnnouncements = async (req, res) => {
  const search = req.query.search?.trim();
  const sort = req.query.sort;
  const page = Number(req.query.page) || 1;
  const perPage = 10;
  const skip = (page - 1) * perPage;

  const where = {};
  if (search) {
    where.title = {
      contains: search,
      mode: 'insensitive',
    };
  }

  const orderBy = {
    createdAt: sort === 'oldest' ? 'asc' : 'desc',
  };

  const [total, data] = await Promise.all([
    prisma.announcement.count({ where }),
    prisma.announcement.findMany({
      where,
      orderBy,
      skip,
      take: perPage,
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / perPage));

  res.json({
    data,
    pagination: {
      total,
      page,
      totalPages,
      perPage,
    },
  });
};

export const getAnnouncementById = async (req, res) => {
  const id = Number(req.params.id);
  const announcement = await prisma.announcement.findUniqueOrThrow({
    where: { id },
  });
  res.json(announcement);
};

export const createAnnouncement = async (req, res) => {
  const announcement = await prisma.announcement.create({
    data: req.body,
  });
  res.status(201).json(announcement);
};

export const updateAnnouncement = async (req, res) => {
  const id = Number(req.params.id);
  const announcement = await prisma.announcement.update({
    where: { id },
    data: req.body,
  });
  res.json(announcement);
};

export const deleteAnnouncement = async (req, res) => {
  const id = Number(req.params.id);
  await prisma.announcement.delete({ where: { id } });
  res.status(204).end();
};
