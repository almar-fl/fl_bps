using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using Microsoft.AspNet.SignalR;

namespace ForestLake.BPS.Web.Hub
{
    public class NotificationHub
    {
    }
}

public class NotificationHub : Hub
{
    public void SendNotification(bool isSuccess, string message)
    {
        // Send notification to all connected clients
        Clients.All.receiveNotification(isSuccess, message);
    }
}