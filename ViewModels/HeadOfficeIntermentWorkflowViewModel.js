$(function () {

    var model = new Vue({
        el: '#workflowModel',
        data: {
            APIURL: pscAPI,
            IntermentAppointmentId: appointmentId,
            ProjectCode: projectCode,
            PurchaseAgreementNumber: paNo,
        },
        methods: {
            //Pre Interment
            ViewPreIntermentOrderForm: function () {
                window.location.href = "/HeadOffice/Interment/PreIntermentOrderForm?Id=" + this.IntermentAppointmentId + "&ProjectCode=" + this.ProjectCode + "&PurchaseAgreementNumber=" + this.PurchaseAgreementNumber;
            },
            ViewPreIntermentMarbleEngravingForm: function () {
                window.location.href = "/HeadOffice/Interment/PreIntermentMarbleEngravingForm?Id=" + this.IntermentAppointmentId + "&ProjectCode=" + this.ProjectCode + "&PurchaseAgreementNumber=" + this.PurchaseAgreementNumber;
            },
            ViewPreIntermentVaultPreparations: function () {
                window.location.href = "/HeadOffice/Interment/PreIntermentVaultPreparations?Id=" + this.IntermentAppointmentId + "&ProjectCode=" + this.ProjectCode + "&PurchaseAgreementNumber=" + this.PurchaseAgreementNumber;
            },
            ViewPreIntermentLocationPreparations: function () {
                window.location.href = "/HeadOffice/Interment/PreIntermentLocationPreparations?Id=" + this.IntermentAppointmentId + "&ProjectCode=" + this.ProjectCode + "&PurchaseAgreementNumber=" + this.PurchaseAgreementNumber;
            },
            ViewPreIntermentGravesitePreparations: function () {
                window.location.href = "/HeadOffice/Interment/PreIntermentGravesitePreparations?Id=" + this.IntermentAppointmentId + "&ProjectCode=" + this.ProjectCode + "&PurchaseAgreementNumber=" + this.PurchaseAgreementNumber;
            },
            ViewPreIntermentProgramPreparations: function () {
                window.location.href = "/HeadOffice/Interment/PreIntermentProgramPreparations?Id=" + this.IntermentAppointmentId + "&ProjectCode=" + this.ProjectCode + "&PurchaseAgreementNumber=" + this.PurchaseAgreementNumber;
            },

            //Actual Interment
            ViewActualIntermentPersonnel: function () {
                window.location.href = "/HeadOffice/Interment/ActualIntermentPersonnel?Id=" + this.IntermentAppointmentId + "&ProjectCode=" + this.ProjectCode + "&PurchaseAgreementNumber=" + this.PurchaseAgreementNumber;
            },
            ViewActualIntermentProgram: function () {
                window.location.href = "/HeadOffice/Interment/ActualIntermentProgram?Id=" + this.IntermentAppointmentId + "&ProjectCode=" + this.ProjectCode + "&PurchaseAgreementNumber=" + this.PurchaseAgreementNumber;
            },
            ViewActualIntermentMarbleMaker: function () {
                window.location.href = "/HeadOffice/Interment/ActualIntermentMarbleMaker?Id=" + this.IntermentAppointmentId + "&ProjectCode=" + this.ProjectCode + "&PurchaseAgreementNumber=" + this.PurchaseAgreementNumber;
            },
            ViewActualIntermentGravesiteProcedure: function () {
                window.location.href = "/HeadOffice/Interment/ActualIntermentGravesiteProcedure?Id=" + this.IntermentAppointmentId + "&ProjectCode=" + this.ProjectCode + "&PurchaseAgreementNumber=" + this.PurchaseAgreementNumber;
            },
            ViewActualIntermentCustomerFeedback: function () {
                window.location.href = "/HeadOffice/Interment/ActualIntermentCustomerFeedback?Id=" + this.IntermentAppointmentId + "&ProjectCode=" + this.ProjectCode + "&PurchaseAgreementNumber=" + this.PurchaseAgreementNumber;
            },

        },
        mounted: function () {
        },
        watch: {
        },
        created: function () {


        }
    });


})