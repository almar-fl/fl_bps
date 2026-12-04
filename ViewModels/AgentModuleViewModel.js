$(function () {
    var model = new Vue({
        el: '#agentModuleModel',
        data: {
            //APIURL: 'http://localhost:51470/',
            APIURL: pscAPI,
            ProjectList: {},
            Project: 'BAC',
            AgentId: '',
            DefaultAgentId: ai,
            AgentLevelCode: alc,
            agentQR: '',
        },
        methods: {
            GetAgentInfo: function () {
                this.Projects = userPC;

                //Check if digital or not
                if (ai.substring(0, 1) == '9') {
                    this.AgentId = this.Project + "-AGT" + this.DefaultAgentId;
                }
                else {
                    this.AgentId = this.DefaultAgentId + "-" + this.AgentLevelCode;
                }

                //Check Agent Level
                var agentlevel;
                if (this.AgentLevelCode == 'AM') {
                    agentlevel = 'UM';
                }
                else if (this.AgentLevelCode == 'UM') {
                    agentlevel = 'SC';
                }

                this.agentQR = 'https://agent.forestlakeparks.com/Registration?Level=' + agentlevel + '&Site=' + this.Project + '&SupId=' + this.AgentId;
                console.log(this.agentQR)
                console.log(this.AgentId)
                var qrcode = new QRCode("qrcode", {
                    colorDark: "#006a40",
                    colorLight: "#ffffff",
                    correctLevel: QRCode.CorrectLevel.H
                });
                qrcode.makeCode(this.agentQR);
            },

        },
        mounted: function () {
            this.GetAgentInfo();
        }
    });

})