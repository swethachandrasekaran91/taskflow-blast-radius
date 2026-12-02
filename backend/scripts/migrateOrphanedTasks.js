/**
 * Safe Migration Script for Orphaned Tasks
 * 
 * Purpose:
 * In early development, tasks may have been created without a 'user' field.
 * This script identifies tasks missing a user reference and safely links them
 * to a target user account (defaulting to the first registered user in the database)
 * without deleting or damaging any existing task records.
 * 
 * Usage:
 *   node backend/scripts/migrateOrphanedTasks.js [--dry-run]
 */

const mongoose = require('mongoose')
const dotenv = require('dotenv')
const path = require('path')

dotenv.config({ path: path.join(__dirname, '../.env') })

const Task = require('../models/Task')
const User = require('../models/User')

async function migrate() {
  const isDryRun = process.argv.includes('--dry-run')

  try {
    console.log('Connecting to MongoDB...')
    await mongoose.connect(process.env.MONGO_URI)
    console.log('Connected.')

    // Find orphaned tasks
    const orphanedTasks = await Task.find({
      $or: [
        { user: { $exists: false } },
        { user: null }
      ]
    })

    console.log(`Found ${orphanedTasks.length} orphaned task(s).`)

    if (orphanedTasks.length === 0) {
      console.log('No orphaned tasks found. Database is clean!')
      process.exit(0)
    }

    // Find the default owner (first registered user)
    const primaryUser = await User.findOne().sort({ createdAt: 1 })
    if (!primaryUser) {
      console.error('Cannot migrate orphaned tasks: No registered user found in the database.')
      console.log('Please register an account first, then run this migration.')
      process.exit(1)
    }

    console.log(`Target owner: ${primaryUser.name} (${primaryUser.email}, ID: ${primaryUser._id})`)

    orphanedTasks.forEach(t => {
      console.log(`  - Task [${t._id}]: "${t.title}"`)
    })

    if (isDryRun) {
      console.log('\n[DRY RUN] No changes were made to the database. Run without --dry-run to commit.')
    } else {
      const result = await Task.updateMany(
        {
          $or: [
            { user: { $exists: false } },
            { user: null }
          ]
        },
        { $set: { user: primaryUser._id } }
      )
      console.log(`\nSuccessfully updated ${result.modifiedCount} task(s). All tasks now belong to ${primaryUser.name}.`)
    }

    process.exit(0)
  } catch (error) {
    console.error('Migration failed:', error)
    process.exit(1)
  }
}

migrate()
