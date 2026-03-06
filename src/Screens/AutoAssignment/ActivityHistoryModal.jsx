
import React, { useMemo } from "react";
import { Modal } from "react-bootstrap";
import { motion, AnimatePresence } from "framer-motion";

const Icon = ({ name, className = "" }) => {
  const icons = {
    arrow_back: (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    tune: (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 6V4M12 6a2 2 0 100 4 2 2 0 000-4zm-8 4h2m10 0h2M4 18h2m10 0h2M6 14v2m0-8v2m12 8v2m0-8v2M6 18h4M14 18h4" strokeLinecap="round"/>
      </svg>
    ),
    calendar_today: (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" strokeLinecap="round" strokeLinejoin="round"/>
        <line x1="16" y1="2" x2="16" y2="6" strokeLinecap="round" strokeLinejoin="round"/>
        <line x1="8" y1="2" x2="8" y2="6" strokeLinecap="round" strokeLinejoin="round"/>
        <line x1="3" y1="10" x2="21" y2="10" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    fact_check: (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    check_circle: (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    cancel: (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" strokeLinecap="round" strokeLinejoin="round"/>
        <line x1="15" y1="9" x2="9" y2="15" strokeLinecap="round" strokeLinejoin="round"/>
        <line x1="9" y1="9" x2="15" y2="15" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    send: (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="22" y1="2" x2="11" y2="13" strokeLinecap="round" strokeLinejoin="round"/>
        <polygon points="22 2 15 22 11 13 2 9 22 2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    verified: (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    dashboard: (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="7" height="9" strokeLinecap="round" strokeLinejoin="round"/>
        <rect x="14" y="3" width="7" height="5" strokeLinecap="round" strokeLinejoin="round"/>
        <rect x="14" y="12" width="7" height="9" strokeLinecap="round" strokeLinejoin="round"/>
        <rect x="3" y="16" width="7" height="5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    calendar_month: (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" strokeLinecap="round" strokeLinejoin="round"/>
        <line x1="16" y1="2" x2="16" y2="6" strokeLinecap="round" strokeLinejoin="round"/>
        <line x1="8" y1="2" x2="8" y2="6" strokeLinecap="round" strokeLinejoin="round"/>
        <line x1="3" y1="10" x2="21" y2="10" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    history: (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" strokeLinecap="round" strokeLinejoin="round"/>
        <polyline points="12 6 12 12 16 14" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    settings: (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="3" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M19.4 15a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H5.78a1.65 1.65 0 0 0-1.51 1 1.65 1.65 0 0 0 .33 1.82l.03.03A10 10 0 0 0 12 17.66a10 10 0 0 0 6.37-2.63z" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M12 2v4" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    error: (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" strokeLinecap="round" strokeLinejoin="round"/>
        <line x1="12" y1="8" x2="12" y2="12" strokeLinecap="round" strokeLinejoin="round"/>
        <line x1="12" y1="16" x2="12.01" y2="16" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    pending: (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" strokeLinecap="round" strokeLinejoin="round"/>
        <polyline points="12 6 12 12 16 14" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    success: (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" strokeLinecap="round" strokeLinejoin="round"/>
        <polyline points="22 4 12 14.01 9 11.01" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  };

  return icons[name] || null;
};

const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  
  try {
    const date = new Date(dateString.replace(' ', 'T'));
    return date.toLocaleString('en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  } catch (error) {
    return dateString;
  }
};

// Function to get badge style (color and icon) based on order_status
const getBadgeStyle = (orderStatus) => {
  const status = orderStatus?.toLowerCase() || '';

  if (status.includes('accepted') || status.includes('approved') || status.includes('complete')) {
    return {
      color: 'text-green-600 bg-green-50',
      icon: 'check_circle'
    };
  } else if (status.includes('refused') || status.includes('reject') || status.includes('cancel')) {
    return {
      color: 'text-red-600 bg-red-50',
      icon: 'cancel'
    };
  } else if (status.includes('planned') || status.includes('pending') || status.includes('scheduled')) {
    return {
      color: 'text-amber-600 bg-amber-50',
      icon: 'pending'
    };
  } else if (status.includes('check') || status.includes('response')) {
    return {
      color: 'text-blue-600 bg-blue-50',
      icon: 'fact_check'
    };
  } else {
    return {
      color: 'text-slate-600 bg-slate-50',
      icon: 'history'
    };
  }
};

const getActionDetails = (action, attempt) => {
  const actionLower = action?.toLowerCase() || '';
  
  if (actionLower.includes('schedule')) {
    return {
      icon: 'calendar_today',
      iconBg: 'bg-amber-100',
      iconColor: 'text-amber-600',
      title: attempt ? `Attempt ${attempt}` : 'Schedule Attempt',
      timestampIcon: 'send'
    };
  } else if (actionLower.includes('response')) {
    return {
      icon: 'fact_check',
      iconBg: 'bg-blue-100',
      iconColor: 'text-blue-600',
      title: 'Response Check',
      timestampIcon: 'verified'
    };
  } else {
    return {
      icon: 'history',
      iconBg: 'bg-slate-100',
      iconColor: 'text-slate-600',
      title: action || 'Activity',
      timestampIcon: 'history'
    };
  }
};

const mapApiDataToTimeline = (apiResponse) => {
  const data = apiResponse?.order_details || [];
  
  if (!Array.isArray(data) || data.length === 0) {
    return [];
  }

  const groupedByTime = data.reduce((acc, item) => {
    const key = `${item.time}-${item.action}-${item.attempt || ''}`;
    if (!acc[key]) {
      acc[key] = {
        ...item,
        orders: []
      };
    }
    acc[key].orders.push({
      order_no: item.order_no,
      order_status: item.order_status,
      guard_name: item.guard_name?.trim(),
      date_begin: item.date_begin,
      date_end: item.date_end,
      action: item.action
    });
    return acc;
  }, {});

  return Object.values(groupedByTime)
    .sort((a, b) => new Date(b.time) - new Date(a.time))
    .map((item, index) => {
      const actionDetails = getActionDetails(item.action, item.attempt);

      let timestampPrefix = 'Action';
      if (item.action?.toLowerCase().includes('schedule')) {
        timestampPrefix = 'Send';
      } else if (item.action?.toLowerCase().includes('response')) {
        timestampPrefix = 'Checked';
      }
      
      return {
        id: `${item.time}-${item.action}-${index}`,
        type: item.action?.toLowerCase().includes('schedule') ? 'schedule' : 'response',
        ...actionDetails,
        badge: item.action?.toUpperCase() || 'ACTIVITY',
        badgeColor: item.action?.toLowerCase().includes('schedule') 
          ? 'text-amber-600 bg-amber-50' 
          : 'text-blue-600 bg-blue-50',
        items: item.orders.map(order => {
              
          let displayStatus = order.order_status;
          let statusStyle = getBadgeStyle(order.order_status);
              
          // Special condition for response_check with Shift Planned
          if (order.action?.toLowerCase().includes('response') && 
              order.order_status?.toLowerCase().includes('planned')) {
            displayStatus = 'Not Respond';
            statusStyle = {
              color: 'text-red-600 bg-red-50',
              icon: 'cancel'
            };
          }
          
          return {
            orderNo: `#${order.order_no}`,
            status: displayStatus,
            statusColor: statusStyle.color,
            statusIcon: statusStyle.icon,
            guard: order.guard_name || 'N/A',
            originalStatus: order.order_status,
            action: order.action
          };
        }),
        timestamp: `${timestampPrefix} At: ${formatDate(item.time)}`,
        timestampIcon: actionDetails.timestampIcon,
        rawData: item
      };
    });
};

const ActivityHistoryModal = ({ 
  show, 
  onHide, 
  invoiceData,
  historyData = {},
  loading = false,
  error = null
}) => {
  const mappedData = useMemo(() => {
    return mapApiDataToTimeline(historyData);
  }, [historyData]);

  return (
    <div style={{ maxHeight: "65vh" }}>
      <Modal
        show={show}
        onHide={onHide}
        size="lg"
        centered
        dialogClassName="max-w-[400px] md:max-w-[450px] w-[95%] sm:w-[92%] mx-auto"
        contentClassName="bg-[#f6f7f8] dark:bg-[#101822] border-0 rounded-2xl overflow-hidden"
      >
        <style>
          {`
            .timeline-line::before {
              content: '';
              position: absolute;
              left: 20px;
              top: 0;
              bottom: 0;
              width: 2px;
              background-color: #e2e8f0;
            }
            .dark .timeline-line::before {
              background-color: #1e293b;
            }
            .no-scrollbar::-webkit-scrollbar {
              display: none;
            }
            .no-scrollbar {
              -ms-overflow-style: none;
              scrollbar-width: none;
            }
            
            @media (max-width: 480px) {
              .timeline-line::before {
                left: 16px;
              }
            }
          `}
        </style>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.3 }}
        >
          {/* Header */}
          <div className="sticky top-0 z-10 flex items-center bg-[#f6f7f8]/80 dark:bg-[#101822]/80 backdrop-blur-md px-3 sm:px-4 py-3 border-b border-slate-200 dark:border-slate-800 justify-between ">
            <button
              onClick={onHide}
              className="text-slate-900 dark:text-slate-100 flex size-8 sm:size-10 items-center justify-center rounded-full hover:bg-slate-200/50 dark:hover:bg-slate-800/50 transition-colors"
            >
              <Icon name="arrow_back" className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
            <h1 className="text-slate-900 dark:text-slate-100 text-base sm:text-lg font-bold leading-tight tracking-tight flex-1 text-center px-2">
              Activity History
            </h1>
            {invoiceData && (
              <div className="flex items-center justify-end min-w-[60px] sm:min-w-[80px]">
                <span className="text-[10px] sm:text-xs bg-[#136dec]/10 text-[#136dec] px-2 py-1 rounded-full truncate max-w-[70px] sm:max-w-[100px]">
                  #{invoiceData.invoice_no}
                </span>
              </div>
            )}
          </div>

          {/* Timeline Content */}
          <div
            className="relative flex flex-col px-3 sm:px-4 pt-4 sm:pt-6 pb-4 sm:pb-6 timeline-line overflow-y-auto timeline-line"
          >
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="w-8 h-8 border-4 border-[#136dec] border-t-transparent rounded-full animate-spin"></div>
                <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">Loading history...</p>
              </div>
            ) : error ? (
              <div className="text-center py-12">
                <Icon name="error" className="w-12 h-12 text-red-500 mx-auto mb-3" />
                <p className="text-sm text-red-500 dark:text-red-400">{error}</p>
                <button 
                  onClick={onHide}
                  className="mt-4 px-4 py-2 bg-[#136dec] text-white text-sm rounded-lg"
                >
                  Close
                </button>
              </div>
            ) : (
              <AnimatePresence mode="popLayout">
                {mappedData.length > 0 ? (
                  mappedData.map((item, index) => (
                    <motion.div
                      key={item.id || index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ delay: index * 0.05 }}
                      className="relative pl-8 sm:pl-10 pb-6 sm:pb-8 last:pb-0"
                    >
                      {/* Icon Circle */}
                      <div
                        className={`absolute left-0 top-0.5 flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-full ${item.iconBg} ${item.iconColor} z-10 border-2 sm:border-4 border-[#f6f7f8] dark:border-[#101822]`}
                      >
                        <Icon name={item.icon} className="w-4 h-4 sm:w-5 sm:h-5" />
                      </div>

                      {/* Content Card */}
                      <div className="flex flex-col gap-2 sm:gap-3 p-3 sm:p-4 bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800">
                        {/* Header */}
                        <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800 pb-1.5 sm:pb-2">
                          <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100">
                            {item.title}
                          </h3>
                        </div>

                        {/* Items - Multiple orders per action */}
                        <div className="space-y-3 sm:space-y-4">
                          {item.items.map((subItem, idx) => (
                            <div key={idx} className="flex flex-col gap-1">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] sm:text-xs font-medium text-slate-500">
                                  Order {subItem.orderNo}
                                </span>
                                <span
                                  className={`text-[10px] sm:text-[12px] font-bold px-1 sm:px-1.5 py-0.5 rounded flex items-center gap-0.5 sm:gap-1 ${subItem.statusColor}`}
                                >
                                  {subItem.statusIcon && (
                                    <Icon
                                      name={subItem.statusIcon}
                                      className="w-3 h-3 sm:w-4 sm:h-4"
                                    />
                                  )}
                                  {subItem.status}
                                </span>
                              </div>
                              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                                Guard:{" "}
                                <span className="font-semibold text-slate-900 dark:text-slate-100">
                                  {subItem.guard}
                                </span>
                              </p>
                            </div>
                          ))}
                        </div>

                        {/* Timestamp */}
                        <div className="pt-1.5 sm:pt-2 mt-0.5 sm:mt-1 border-t border-slate-50 dark:border-slate-800 flex items-center gap-1 sm:gap-1.5">
                          <Icon
                            name={item.timestampIcon}
                            className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-400"
                          />
                          <p className="text-[9px] sm:text-[11px] text-slate-400 mb-0 truncate">
                            {item.timestamp}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="text-center py-8 sm:py-12">
                    <Icon name="history" className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                    <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400">No activity logs found</p>
                  </div>
                )}
              </AnimatePresence>
            )}
          </div>
        </motion.div>
      </Modal>
    </div>
  );
};

export default ActivityHistoryModal;