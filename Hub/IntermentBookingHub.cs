using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using Microsoft.AspNet.SignalR;

namespace ForestLake.BPS.Web.Hub
{
    public class IntermentBookingHub
    {
    }
}

public class IntermentBookingHub : Hub
{
    public void JoinGroup(string groupName)
    {
        Groups.Add(Context.ConnectionId, groupName);
    }

    // Method to send notifications to a specific group
    public void SendNotificationToGroup(string groupName, bool IsSuccess, string message)
    {
        Clients.Group(groupName).ReceiveNotification(groupName, IsSuccess, message);
    }

    // Method to send notifications to all clients
    public void SendNotificationToAll(string IsSuccess, string message, string customParam)
    {
        Clients.All.ReceiveNotification(IsSuccess, message, customParam);
    }
}