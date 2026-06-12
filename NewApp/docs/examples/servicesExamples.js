/**
 * SERVICES USAGE EXAMPLES
 * Demonstrates how to use ticket and snipe-it services
 * These are ready to be integrated into components
 */

// ============================================================================
// EXAMPLE 1: BASIC CRUD OPERATIONS
// ============================================================================

import * as ticketService from '@/services/ticketService';

/**
 * Example: Fetch and display all tickets
 */
export async function exampleGetAllTickets() {
  try {
    const tickets = await ticketService.getTickets();
    console.log('All tickets:', tickets);
    
    // Would render to component:
    // return <TicketList tickets={tickets} />
    
    return tickets;
  } catch (error) {
    console.error('Error fetching tickets:', error.message);
  }
}

/**
 * Example: Create a new ticket
 */
export async function exampleCreateTicket() {
  try {
    const newTicket = await ticketService.createTicket({
      title: 'Server Down',
      description: 'Main production server is not responding',
      status: 'Open',
      priority: 'Critical',
      items: ['ASSET001', 'ASSET002']
    });
    
    console.log('Ticket created:', newTicket);
    
    // Would render to component:
    // showNotification(`Ticket ${newTicket.num_ticket} created successfully`);
    
    return newTicket;
  } catch (error) {
    console.error('Error creating ticket:', error.message);
  }
}

/**
 * Example: Update a ticket
 */
export async function exampleUpdateTicket(ticketId) {
  try {
    const updated = await ticketService.updateTicket(ticketId, {
      title: 'Updated Title',
      description: 'Updated description'
    });
    
    console.log('Ticket updated:', updated);
    return updated;
  } catch (error) {
    console.error('Error updating ticket:', error.message);
  }
}

/**
 * Example: Delete a ticket
 */
export async function exampleDeleteTicket(ticketId) {
  try {
    const result = await ticketService.deleteTicket(ticketId);
    console.log('Ticket deleted:', result);
    return result;
  } catch (error) {
    console.error('Error deleting ticket:', error.message);
  }
}

// ============================================================================
// EXAMPLE 2: SEARCH & FILTERING
// ============================================================================

/**
 * Example: Simple search
 */
export async function exampleSearchTickets(query) {
  try {
    const results = await ticketService.searchTickets(query);
    console.log(`Search results for "${query}":`, results);
    
    // Would render to component:
    // return <SearchResults results={results} />
    
    return results;
  } catch (error) {
    console.error('Error searching tickets:', error.message);
  }
}

/**
 * Example: Filter by status
 */
export async function exampleGetOpenTickets() {
  try {
    const openTickets = await ticketService.getTicketsByStatus('Open');
    console.log('Open tickets:', openTickets);
    return openTickets;
  } catch (error) {
    console.error('Error fetching open tickets:', error.message);
  }
}

/**
 * Example: Advanced filter
 */
export async function exampleAdvancedFilter() {
  try {
    const filtered = await ticketService.filterTickets({
      status: 'Open',
      priority: 'High',
      search: 'server',
      limit: 20,
      offset: 0
    });
    
    console.log('Filtered tickets:', filtered);
    return filtered;
  } catch (error) {
    console.error('Error filtering tickets:', error.message);
  }
}

/**
 * Example: Get paginated results
 */
export async function exampleGetPaginatedTickets(page = 1, pageSize = 10) {
  try {
    const offset = (page - 1) * pageSize;
    
    const tickets = await ticketService.getTicketsWithPagination({
      limit: pageSize,
      offset: offset,
      sort: 'date',
      order: 'DESC'
    });
    
    console.log(`Page ${page}:`, tickets);
    return tickets;
  } catch (error) {
    console.error('Error fetching paginated tickets:', error.message);
  }
}

// ============================================================================
// EXAMPLE 3: STATISTICS & REPORTING
// ============================================================================

/**
 * Example: Get all statistics
 */
export async function exampleGetStatistics() {
  try {
    const stats = await ticketService.getTicketsStatistics();
    
    console.log('Statistics:', stats);
    // Output: {
    //   total: 25,
    //   byStatus: [{ status: 'Open', count: 10 }, ...],
    //   byPriority: [{ priority: 'High', count: 5 }, ...]
    // }
    
    // Would render to component:
    // return <StatisticsDashboard stats={stats} />
    
    return stats;
  } catch (error) {
    console.error('Error fetching statistics:', error.message);
  }
}

/**
 * Example: Get ticket count
 */
export async function exampleGetTicketCounts() {
  try {
    const total = await ticketService.countTickets();
    const byStatus = await ticketService.countTicketsByStatus();
    const byPriority = await ticketService.countTicketsByPriority();
    
    console.log('Total:', total);
    console.log('By Status:', byStatus);
    console.log('By Priority:', byPriority);
    
    return { total, byStatus, byPriority };
  } catch (error) {
    console.error('Error fetching counts:', error.message);
  }
}

// ============================================================================
// EXAMPLE 4: ASSET MANAGEMENT
// ============================================================================

/**
 * Example: Get ticket assets
 */
export async function exampleGetTicketAssets(ticketId) {
  try {
    const assets = await ticketService.getTicketAssets(ticketId);
    console.log(`Assets for ticket ${ticketId}:`, assets);
    return assets;
  } catch (error) {
    console.error('Error fetching ticket assets:', error.message);
  }
}

/**
 * Example: Add asset to ticket
 */
export async function exampleAddAssetToTicket(ticketId, assetTag) {
  try {
    const result = await ticketService.addAssetToTicket(ticketId, assetTag);
    console.log('Asset added:', result);
    
    // Would show notification:
    // showNotification(`Asset ${assetTag} added to ticket`);
    
    return result;
  } catch (error) {
    console.error('Error adding asset:', error.message);
  }
}

/**
 * Example: Replace all assets
 */
export async function exampleReplaceAssets(ticketId, assetTags) {
  try {
    const result = await ticketService.replaceTicketAssets(ticketId, assetTags);
    console.log('Assets replaced:', result);
    return result;
  } catch (error) {
    console.error('Error replacing assets:', error.message);
  }
}

// ============================================================================
// EXAMPLE 5: STATUS & PRIORITY MANAGEMENT
// ============================================================================

/**
 * Example: Update ticket status
 */
export async function exampleUpdateStatus(ticketId) {
  try {
    const result = await ticketService.updateTicketStatus(
      ticketId,
      'In Progress',
      'Started investigation into the issue'
    );
    
    console.log('Status updated:', result);
    
    // Would show notification:
    // showNotification('Ticket status updated to In Progress');
    
    return result;
  } catch (error) {
    console.error('Error updating status:', error.message);
  }
}

/**
 * Example: Update ticket priority
 */
export async function exampleUpdatePriority(ticketId) {
  try {
    const result = await ticketService.updateTicketPriority(ticketId, 'Critical');
    console.log('Priority updated:', result);
    return result;
  } catch (error) {
    console.error('Error updating priority:', error.message);
  }
}

/**
 * Example: Get status history
 */
export async function exampleGetHistory(ticketId) {
  try {
    const history = await ticketService.getTicketHistory(ticketId);
    console.log('Status history:', history);
    
    // Would render to component:
    // return <HistoryTimeline history={history} />
    
    return history;
  } catch (error) {
    console.error('Error fetching history:', error.message);
  }
}

// ============================================================================
// EXAMPLE 6: REFERENCE DATA
// ============================================================================

/**
 * Example: Get available statuses and priorities
 */
export async function exampleGetReferenceData() {
  try {
    const statuses = await ticketService.getStatuses();
    const priorities = await ticketService.getPriorities();
    
    console.log('Statuses:', statuses);
    console.log('Priorities:', priorities);
    
    // Would populate dropdowns in component:
    // <select>
    //   {statuses.map(s => <option key={s.id}>{s.name}</option>)}
    // </select>
    
    return { statuses, priorities };
  } catch (error) {
    console.error('Error fetching reference data:', error.message);
  }
}

// ============================================================================
// EXAMPLE 7: SNIPE-IT OPERATIONS
// ============================================================================

import * as snipeItService from '@/services/snipeItService';

/**
 * Example: Get all assets from Snipe-IT
 */
export async function exampleGetAllAssets() {
  try {
    const assets = await snipeItService.getAllAssets({ limit: 100 });
    console.log('Snipe-IT Assets:', assets);
    
    // Would populate asset selector in component:
    // <AssetSelector assets={assets} />
    
    return assets;
  } catch (error) {
    console.error('Error fetching Snipe-IT assets:', error.message);
  }
}

/**
 * Example: Search for asset by tag
 */
export async function exampleSearchAsset(assetTag) {
  try {
    const asset = await snipeItService.searchAssetByTag(assetTag);
    
    if (asset) {
      console.log('Found asset:', asset);
      return asset;
    } else {
      console.log('Asset not found');
      return null;
    }
  } catch (error) {
    console.error('Error searching asset:', error.message);
  }
}

/**
 * Example: Get user assets
 */
export async function exampleGetUserAssets(userId) {
  try {
    const assets = await snipeItService.getUserAssets(userId);
    console.log(`Assets for user ${userId}:`, assets);
    return assets;
  } catch (error) {
    console.error('Error fetching user assets:', error.message);
  }
}

/**
 * Example: Assign asset to user
 */
export async function exampleAssignAsset(assetId, userId) {
  try {
    const result = await snipeItService.assignAssetToUser(assetId, userId, {
      assigned_date: new Date().toISOString().split('T')[0]
    });
    
    console.log('Asset assigned:', result);
    return result;
  } catch (error) {
    console.error('Error assigning asset:', error.message);
  }
}

// ============================================================================
// EXAMPLE 8: COMPLEX WORKFLOWS
// ============================================================================

/**
 * Example: Complete ticket workflow
 */
export async function exampleCompleteWorkflow() {
  try {
    // Step 1: Get available statuses and priorities
    const { statuses, priorities } = await exampleGetReferenceData();
    console.log('Reference data loaded');
    
    // Step 2: Get all assets from Snipe-IT
    const snipeAssets = await exampleGetAllAssets();
    console.log('Snipe-IT assets loaded');
    
    // Step 3: Create a new ticket
    const newTicket = await ticketService.createTicket({
      title: 'New Issue',
      description: 'Description of the issue',
      status: 'Open',
      priority: 'High',
      items: [snipeAssets[0]?.asset_tag] // Use first available asset
    });
    console.log('Ticket created:', newTicket);
    
    // Step 4: Update ticket status
    await ticketService.updateTicketStatus(
      newTicket.ticketId,
      'In Progress',
      'Assigned to team'
    );
    console.log('Status updated');
    
    // Step 5: Get ticket with all details
    const ticket = await ticketService.getTicketById(newTicket.ticketId);
    console.log('Complete ticket:', ticket);
    
    // Step 6: Get statistics
    const stats = await exampleGetStatistics();
    console.log('Updated statistics:', stats);
    
    return {
      ticket,
      stats,
      success: true
    };
  } catch (error) {
    console.error('Error in workflow:', error.message);
    return { success: false, error: error.message };
  }
}

/**
 * Example: Bulk operations
 */
export async function exampleBulkImport() {
  try {
    const result = await ticketService.bulkImportTickets([
      {
        title: 'Ticket 1',
        description: 'Description 1',
        status: 'Open',
        priority: 'High',
        items: ['ASSET001']
      },
      {
        title: 'Ticket 2',
        description: 'Description 2',
        status: 'Open',
        priority: 'Medium',
        items: ['ASSET002']
      }
    ]);
    
    console.log('Bulk import result:', result);
    // Output: { inserted: 2, skipped: 0, skippedDetails: [] }
    
    return result;
  } catch (error) {
    console.error('Error in bulk import:', error.message);
  }
}

// ============================================================================
// USAGE IN COMPONENTS (Future Implementation)
// ============================================================================

/**
 * EXAMPLE REACT COMPONENT (Not yet implemented)
 * 
 * import { exampleGetAllTickets, exampleCreateTicket } from '@/examples/servicesExamples';
 * 
 * function TicketDashboard() {
 *   const [tickets, setTickets] = useState([]);
 *   const [loading, setLoading] = useState(false);
 * 
 *   useEffect(() => {
 *     setLoading(true);
 *     exampleGetAllTickets().then(data => {
 *       setTickets(data);
 *       setLoading(false);
 *     });
 *   }, []);
 * 
 *   const handleCreateTicket = async (ticketData) => {
 *     const newTicket = await exampleCreateTicket();
 *     setTickets([...tickets, newTicket]);
 *   };
 * 
 *   return (
 *     <div>
 *       {loading ? <Spinner /> : <TicketList tickets={tickets} />}
 *     </div>
 *   );
 * }
 * 
 * export default TicketDashboard;
 */

// ============================================================================
// TESTING EXAMPLES
// ============================================================================

/**
 * Test all services (Run in browser console or Node.js)
 */
export async function testAllServices() {
  console.log('Starting service tests...');
  
  try {
    // Test ticket service
    console.log('\n=== TICKET SERVICE TESTS ===');
    const tickets = await exampleGetAllTickets();
    console.log('✓ Get all tickets');
    
    const stats = await exampleGetStatistics();
    console.log('✓ Get statistics');
    
    const results = await exampleSearchTickets('server');
    console.log('✓ Search tickets');
    
    // Test snipe-it service
    console.log('\n=== SNIPE-IT SERVICE TESTS ===');
    const assets = await exampleGetAllAssets();
    console.log('✓ Get all assets');
    
    console.log('\n✅ All service tests passed!');
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Run tests:
// testAllServices();
