import { useParams } from "react-router-dom";
import { useTimelineMessagesQuery } from "../../../redux/features/finance/projects";
import "../../css/TimelineMessages.css";

import { useState } from "react";

const TimelineMessages = () => {
  const { id: project_id } = useParams();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(-1);

  const { data: inboxData, isLoading: inboxLoading } = useTimelineMessagesQuery(
    {
      project_id,
      category: "inbox",
      page,
      limit,
    }
  );

  const { data: sentData, isLoading: sentLoading } = useTimelineMessagesQuery({
    project_id,
    category: "sent",
    page,
    limit,
  });

  const [activeTab, setActiveTab] = useState("Inbox");

  if (inboxLoading || sentLoading) return <div>Loading...</div>;

  return (
    <div className="timeline-messages mt-4">
      {/* Tabs for toggling between Inbox and Sent */}
      <div className="tabs">
        <button
          className={`tab ${activeTab === "Inbox" ? "active" : ""}`}
          onClick={() => setActiveTab("Inbox")}
        >
          Inbox
        </button>
        <button
          className={`tab ${activeTab === "Sent" ? "active" : ""}`}
          onClick={() => setActiveTab("Sent")}
        >
          Sent
        </button>
      </div>

      {/* Main content area displaying the messages */}
      {activeTab == "Inbox" ? (
        <main className="messages-content">
          <div className="message-list">
            {inboxData?.data?.map((message) => (
              <div
                key={message._id}
                className={`message-card ${
                  message.status === "unread" ? "unread" : ""
                }`}
              >
                <div className="message-header">
                  <span className="sender">From: {message.sender}</span>
                  <span className="timestamp">
                    {new Date(message.createdAt).toLocaleString()}
                  </span>
                </div>
                <div className="message-subject">{message.subject}</div>
                <div className="message-preview">{message.message}</div>
              </div>
            ))}
          </div>
        </main>
      ) : (
        <main className="messages-content">
          <div className="message-list">
            {sentData?.data?.map((message) => (
              <div
                key={message._id}
                className={`message-card ${
                  message.status === "unread" ? "unread" : ""
                }`}
              >
                <div className="message-header">
                  <span className="sender">To:{message.receiver}</span>
                  <span className="timestamp">
                    {new Date(message.createdAt).toLocaleString()}
                  </span>
                </div>
                <div className="message-subject">{message.subject}</div>
                <div className="message-preview">{message.message}</div>
              </div>
            ))}
          </div>
        </main>
      )}
    </div>
  );
};

export default TimelineMessages;

// const TimelineMessages = () => {
//   const { id: project_id } = useParams();
//   const { data } = useTimelineMessagesQuery({ project_id });

//   if (!data) return <div>Loading...</div>;

//   return (
//     <>
//       <div className="timeline-messages">
//         {/* <aside className="sidebar">
//           <h3>Messages</h3>
//           <ul>
//             <li>Inbox</li>
//             <li>Sent</li>
//           </ul>
//         </aside> */}

//         {/* Main content area displaying the messages */}
//         <main className="messages-content">
//           <div className="message-list">
//             {data?.data?.map((message) => (
//               <div
//                 key={message._id}
//                 className={`message-card ${
//                   message.status == "unread" ? "unread" : ""
//                 }`}
//               >
//                 <div className="message-header">
//                   <span className="sender">{message.sender}</span>
//                   <span className="timestamp">
//                     {new Date(message.createdAt).toLocaleString()}
//                   </span>
//                 </div>
//                 <div className="message-subject">{message.subject}</div>
//                 <div className="message-preview">{message.message}</div>
//               </div>
//             ))}
//           </div>
//         </main>
//       </div>
//     </>
//   );
// };

// export default TimelineMessages;
