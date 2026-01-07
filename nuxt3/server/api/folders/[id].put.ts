import Folder from '~/server/models/Folder'
import { requireAuth } from '~/server/utils/auth'

const ALLOWED_FIELDS = ['name', 'parent', 'icon', 'color', 'order'] as const

export default defineEventHandler(async (event) => {
  await requireAuth(event)
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)

  if (!id) {
    throw createError({ statusCode: 400, message: 'Folder ID is required' })
  }

  try {
    // Get current folder to check for parent change
    const currentFolder = await Folder.findById(id)
    if (!currentFolder) {
      throw createError({ statusCode: 404, message: 'Folder not found' })
    }

    const oldParentId = currentFolder.parent?.toString() || null
    const newParentId = 'parent' in body ? (body.parent || null) : oldParentId

    const updateData = Object.fromEntries(
      ALLOWED_FIELDS
        .filter(key => key in body)
        .map(key => [key, key === 'parent' ? (body[key] || null) : body[key]])
    )

    const folder = await Folder.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true }
    )

    if (!folder) {
      throw createError({ statusCode: 404, message: 'Folder not found' })
    }

    // Handle parent change: update children arrays
    if ('parent' in body && oldParentId !== newParentId) {
      // Remove from old parent's children
      if (oldParentId) {
        await Folder.findByIdAndUpdate(oldParentId, {
          $pull: { children: { item: folder._id } },
        })
      }

      // Add to new parent's children
      if (newParentId) {
        await Folder.findByIdAndUpdate(newParentId, {
          $push: {
            children: {
              item: folder._id,
              itemType: 'folder',
              order: folder.order,
              addedAt: new Date(),
              title: folder.name,
              icon: folder.icon,
              color: folder.color,
            },
          },
        })
      }
    }

    // Update cached metadata in parent's children array if name/icon/color changed
    if (('name' in body || 'icon' in body || 'color' in body) && folder.parent) {
      await Folder.updateOne(
        { _id: folder.parent, 'children.item': folder._id },
        {
          $set: {
            'children.$.title': folder.name,
            'children.$.icon': folder.icon,
            'children.$.color': folder.color,
          },
        }
      )
    }

    return {
      id: folder._id.toString(),
      _id: folder._id.toString(),
      name: folder.name,
      parent: folder.parent?.toString() || null,
      children: (folder.children || []).map((child: any) => ({
        item: child.item?.toString(),
        itemType: child.itemType,
        order: child.order,
        addedAt: child.addedAt,
        title: child.title,
        icon: child.icon,
        color: child.color,
      })),
      icon: folder.icon,
      color: folder.color,
      order: folder.order,
      organization: folder.organization?.toString(),
      uri: folder.uri,
      typeUri: folder.typeUri,
      createdAt: folder.createdAt,
      updatedAt: folder.updatedAt,
    }
  } catch (error: any) {
    if (error.statusCode) throw error
    throw createError({ statusCode: 500, message: error.message })
  }
})
