sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/UploadCollectionParameter",
    "sap/m/upload/Uploader",
    "sap/ui/core/Fragment"
  ],
  function (Controller, JSONModel, MessageBox, MessageToast, UploadCollectionParameter, Uploader, Fragment) {
    "use strict";

    var that,
      AppraisalYearMDL,
      HeaderMDL,
      iPernr,
      ViewModel,
      OverallSummaryMDL,
      AppriasaeeoffAttachmentMDL,
      RepresentoffAttachmentMDL,
      AppraisalDetailsMDL,
      iLoginPernr,
      FYStartDate,
      FYEndDate,
      sReqId,
      sFormatType,
      sStartDate,
      sEndDate,
      CalAdminMarks,
      AdminEditable,
      AdminPernr,
      oPastyearmarksMDL;

    return Controller.extend("zappraisalappr.controller.Representation", {
      onInit: function () {
        this.getOwnerComponent().getRouter().getRoute('Representation').attachPatternMatched(this._onObjectMatched, this);
      },

      onPressNavBack: function () {
        this.getOwnerComponent().getRouter().navTo("RepList");
      },

      handleFullScreen: function () {
        var sLayout = "MidColumnFullScreen";
        this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
        this.getView().byId("idFull1").setVisible(false);
        this.getView().byId("idExitFull").setVisible(true);
      },

      handleExitFullScreen: function () {
        var sLayout = "TwoColumnsMidExpanded";
        this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
        this.getView().byId("idFull1").setVisible(true);
        this.getView().byId("idExitFull").setVisible(false);
      },

      //close button will appear on mobile device - for master-detail navigation
      handleClose: function () {
        var sLayout = "OneColumn";
        this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
      },

      _onObjectMatched: function (oEvent) {
        that = this;

        var sLoginUserId = sap.ushell.Container.getService("UserInfo").getUser().getId();
        if (sLoginUserId !== 'DEFAULT_USER') {
          iLoginPernr = Number(sLoginUserId.substr(1, sLoginUserId.length));
        }
        else {
          iLoginPernr = 23456;
          // iLoginPernr = 25464;
          // iLoginPernr = 13226;
        }

        sReqId = oEvent.getParameter('arguments').RequestId,
          iPernr = oEvent.getParameter('arguments').Pernr,
          FYStartDate = oEvent.getParameter('arguments').FiscalYearBegda,
          FYEndDate = oEvent.getParameter('arguments').FiscalYearEndda,

          that.getView().byId("idExitFull").setVisible(false);

        ViewModel = new JSONModel({
          SummaryRowcount: 0,
          MaxMarks: 0,
          Attachments: [],
          uploadButtonInvisible: false,
          AdminMarks: true,
          AdminComments: true,
          AdminAction: true,
          editable: true
        });
        that.getView().setModel(ViewModel, "ViewModel");

        AppraisalYearMDL = new JSONModel([]);
        that.getView().setModel(AppraisalYearMDL, "AppraisalYearMDL");

        // to show the date on the Screen
        var startDate = FYStartDate.split("-")[0];
        var endDate = FYEndDate.split("-")[0];

        if (sap.ui.Device.system.phone) {
          that.getView().byId("idAppYear").setVisible(false);
          that.getView().byId("idButt").setVisible(false);
          that.getView().byId("idAppYearMob").setVisible(true);
          that.getView().byId("idButMob").setVisible(true);
        } else {
          that.getView().byId("idAppYear").setVisible(true);
          that.getView().byId("idButt").setVisible(true);
          that.getView().byId("idAppYearMob").setVisible(false);
          that.getView().byId("idButMob").setVisible(false);
        }

        that.getView().getModel("ViewModel").setProperty("/StartYear", startDate);
        that.getView().getModel("ViewModel").setProperty("/EndYear", endDate);

        HeaderMDL = new JSONModel([]);
        that.getView().setModel(HeaderMDL, "HeaderMDL");

        OverallSummaryMDL = new JSONModel([]);
        that.getView().setModel(OverallSummaryMDL, "OverallSummaryMDL");

        AppraisalDetailsMDL = new JSONModel([]);
        that.getView().setModel(AppraisalDetailsMDL, "AppraisalDetailsMDL");

        oPastyearmarksMDL = new JSONModel([]);
        that.getView().setModel(oPastyearmarksMDL, "oPastyearmarksMDL");

        AppriasaeeoffAttachmentMDL = new JSONModel([]);
        that.getView().setModel(AppriasaeeoffAttachmentMDL, "AppriasaeeoffAttachmentMDL");

        RepresentoffAttachmentMDL = new JSONModel([]);
        that.getView().setModel(RepresentoffAttachmentMDL, "RepresentoffAttachmentMDL");

        var oBackEndModel = this.getOwnerComponent().getModel();
        sap.ui.core.BusyIndicator.show();

        var sHeaderCall = encodeURIComponent("Pernr=" + iPernr + ",FiscalYearBegda=datetime'" + FYStartDate + "',FiscalYearEndda=datetime'" + FYEndDate + "'");
        //Displaying Header details
        oBackEndModel.read("/EmployeeInfoSet(" + sHeaderCall + ")", {
          success: (that._fGetHeaderSuccess),
          error: (that._fBackEndInvocationError)
        });
      },

      // Header Success Call
      _fGetHeaderSuccess: function (oData) {
        sap.ui.core.BusyIndicator.hide();
        that.getView().getModel("HeaderMDL").setData(oData);

        that._fGetAppraisalInfo();
      },

      // Apprisal Detail Set
      _fGetAppraisalInfo: function () {
        var oBackEndModel = this.getOwnerComponent().getModel();
        sap.ui.core.BusyIndicator.show();

        var sAppraisalInfoCall = "Pernr=" + iPernr + ",RequestId='" + sReqId + "',FiscalYearBegda=datetime'" + encodeURIComponent(FYStartDate) + "',FiscalYearEndda=datetime'" + encodeURIComponent(FYEndDate) + "'";

        //Appraisal details
        oBackEndModel.read("/AppraisalDetailsSet(" + sAppraisalInfoCall + ")", {
          success: (that._fGetAppraisalDetailsInfoSuccess),
          error: (that._fBackEndInvocationError)
        });

      },

      // Appraisal details Success 
      _fGetAppraisalDetailsInfoSuccess: function (oData) {
        sap.ui.core.BusyIndicator.hide();
        that.getView().getModel("AppraisalDetailsMDL").setData(oData);

        AdminPernr = AppraisalDetailsMDL.oData.AdminPernr;
        AdminEditable = AppraisalDetailsMDL.oData.CurrentApprovalPernr;

        that.fnEditable();
        that.fGetAttachmentofAppraisee();
        that._fGetFormatDetails();
        that.fGetPast3YearsMarks();
      },

      // Format Detail for Visible of the Budgetary & Non Budgetary
      _fGetFormatDetails: function () {
        var oBackEndModel = that.getOwnerComponent().getModel();
        sap.ui.core.BusyIndicator.show();
        var aFilters = [];
        var startDate = new Date(FYStartDate);
        var endDate = new Date(FYEndDate);
        aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
        aFilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate(), 12, 30)));
        aFilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate(), 12, 30)));

        //Format details
        oBackEndModel.read("/FormatSet()", {
          filters: aFilters,
          success: (that._fGetFormatDetailsSuccess),
          error: (that._fBackEndInvocationError)
        });
      },

      // Format Detail for Visible of the Budgetary & Non Budgetary Success
      _fGetFormatDetailsSuccess: function (oData) {
        sap.ui.core.BusyIndicator.hide();
        oData.results.map(item => {
          sFormatType = item.FormatType;
          that._fGetAuthorityRequestDetails(sFormatType);
        })
        ViewModel.refresh();
        ViewModel.setProperty("/BusyBudgetary", false);
      },

      // Appraisee Attachment Call  
      fGetAttachmentofAppraisee: function () {
        var oBackEndModel = that.getOwnerComponent().getModel();
        ViewModel.setProperty("/BusyDelayAttachment", true);
        var aFilters = [];
        var startDate = new Date(FYStartDate);
        var endDate = new Date(FYEndDate);
        var Request = decodeURIComponent(sReqId);
        aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
        aFilters.push(new sap.ui.model.Filter("RequestId", sap.ui.model.FilterOperator.EQ, Request));
        aFilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate(), 12, 30)));
        aFilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate(), 12, 30)));

        // Attachment Call Get
        oBackEndModel.read("/AttachmentSet()", {
          filters: aFilters,
          success: function (oData, response) {
            oData.results = oData.results.filter(oAttachItem => oAttachItem.AttachSection === '06');
            AppriasaeeoffAttachmentMDL.setData(oData.results);
          },
          error: function (error, response) {
            sap.m.MessageBox.error(error);
            ViewModel.setProperty("/BusyDelayAttachment", false);
          }
        })
      },

      // Appraisee Attachmnet Open
      onAttachItemOpen: function (oEvent) {
        var sMediaSrc = oEvent.getSource().getBindingContext("AppriasaeeoffAttachmentMDL").getObject().__metadata.media_src;
        var sAttachmentURI = sMediaSrc.substring(sMediaSrc.indexOf("/sap/"), sMediaSrc.length);
        window.open(sAttachmentURI);
      },

      // Past 3 Years Marks
      fGetPast3YearsMarks: function () {
        var oBackEndModel = that.getOwnerComponent().getModel();
        // var startDate = new Date(FYStartDate.getFullYear(), FYStartDate.getMonth(), FYStartDate.getDate(), 12, 30);
        // var endDate =  new Date(FYEndDate.getFullYear(), FYEndDate.getMonth(), FYEndDate.getDate(), 12, 30);
        oBackEndModel.callFunction("/GetPast3YearsMarks", {
          urlParameters: {
            Pernr: iPernr,
            FisicalYearBegda: FYStartDate,
            FisicalYearEndda: FYEndDate,
            RequestId: "",
          },
          success: function (oData, response) {
            oPastyearmarksMDL.setData(oData);
          },
          error: (that._fBackEndInvocationError)
        })
      },

      // Summary table Details 
      _fGetAuthorityRequestDetails: function (FormatType) {
        var oBackEndModel = that.getOwnerComponent().getModel();
        sap.ui.core.BusyIndicator.show();

        var aFilters = [];
        var startDate = new Date(FYStartDate);
        var endDate = new Date(FYEndDate);
        aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
        aFilters.push(new sap.ui.model.Filter("RequestId", sap.ui.model.FilterOperator.EQ, decodeURIComponent(sReqId)));
        aFilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate(), 12, 30)));
        aFilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate(), 12, 30)));
        aFilters.push(new sap.ui.model.Filter("FormatType", sap.ui.model.FilterOperator.EQ, FormatType));

        // Summary Details
        oBackEndModel.read("/OverallSummarySet()", {
          filters: aFilters,
          success: (that._fGetOverallSummaryInfoSuccess),
          error: (that._fBackEndInvocationError)
        });

        // Get Admin Attachments 
        that.fnGetAttachments();
      },

      // Summary of Appraisee table Success
      _fGetOverallSummaryInfoSuccess: function (oData) {
        sap.ui.core.BusyIndicator.hide();
        that.getView().getModel("OverallSummaryMDL").setData(oData.results);
        that.getView().getModel("ViewModel").setProperty("/SummaryRowcount", oData.results.length);
        var MaxMarks = 0,
          Admin = 0;
        for (var i = 0; i < oData.results.length; i++) {
          MaxMarks = MaxMarks + Number(oData.results[i].MaxMarks);
          Admin = Admin + Number(oData.results[i].AdminMarks);
        }
        ViewModel.setProperty("/MaxMarks", MaxMarks.toString());
        var RoundofAdmin = (Math.round(Admin * 100) / 100);
        AppraisalDetailsMDL.setProperty("/AdminMarks", RoundofAdmin.toString());
      },

      // Calculation of Admin Marks
      onChangeAdminMarks: function () {

    var CalAdminMarks = 0;

    for (var i = 0; i < OverallSummaryMDL.oData.length; i++) {

        if (
            Number(OverallSummaryMDL.oData[i].AdminMarks || 0) >
            Number(OverallSummaryMDL.oData[i].MaxMarks || 0)
        ) {

            OverallSummaryMDL.oData[i].ErrorStateAdmin = "Error";

            sap.m.MessageBox.error(
                "Enter marks less than or equal to Maximum Marks"
            );

            return;
        }

        OverallSummaryMDL.oData[i].ErrorStateAdmin = "None";

        CalAdminMarks += Number(
            OverallSummaryMDL.oData[i].AdminMarks || 0
        );
    }

    AppraisalDetailsMDL.setProperty(
        "/AdminMarks",
        (Math.round(CalAdminMarks * 100) / 100).toString()
    );

    OverallSummaryMDL.refresh(true);
},
      // onChangeAdminMarks: function () {
      //   CalAdminMarks = 0;
      //   for (var i = 0; i < OverallSummaryMDL.oData.length; i++) {
      //     if (OverallSummaryMDL.oData[i].ParameterCode == "BUS") {
      //       if (Number(OverallSummaryMDL.oData[i].MaxMarks) < Number(OverallSummaryMDL.oData[i].AdminMarks)) {
      //         OverallSummaryMDL.oData[i].ErrorStateAdmin = "Error";
      //         sap.m.MessageBox.error("Enter marks less than or equal to Maximum Marks");
      //         return;
      //       }
      //       else {
      //         var AdminBus = OverallSummaryMDL.oData[i].AdminMarks;
      //         OverallSummaryMDL.oData[i].ErrorStateAdmin = "None";
      //       }
      //     }
      //     if (OverallSummaryMDL.oData[i].ParameterCode == "KRA") {
      //       if (Number(OverallSummaryMDL.oData[i].MaxMarks) < Number(OverallSummaryMDL.oData[i].AdminMarks)) {
      //         OverallSummaryMDL.oData[i].ErrorStateAdmin = "Error";
      //         sap.m.MessageBox.error("Enter marks less than or equal to Maximum Marks");
      //         return;
      //       }
      //       else {
      //         var AdminKRA = OverallSummaryMDL.oData[i].AdminMarks;
      //         OverallSummaryMDL.oData[i].ErrorStateAdmin = "None";
      //       }
      //     }
      //     if (OverallSummaryMDL.oData[i].ParameterCode == "MAN") {
      //       if (Number(OverallSummaryMDL.oData[i].MaxMarks) < Number(OverallSummaryMDL.oData[i].AdminMarks)) {
      //         OverallSummaryMDL.oData[i].ErrorStateAdmin = "Error";
      //         sap.m.MessageBox.error("Enter marks less than or equal to Maximum Marks");
      //         return;
      //       }
      //       else {
      //         var AdminMan = OverallSummaryMDL.oData[i].AdminMarks;
      //         OverallSummaryMDL.oData[i].ErrorStateAdmin = "None";
      //       }
      //     }
      //     var RoundoffAdmin = Number(AdminBus) + Number(AdminKRA) + Number(AdminMan);
      //     CalAdminMarks = (Math.round(RoundoffAdmin * 100) / 100).toString()
      //   }
      //   AppraisalDetailsMDL.setProperty("/AdminMarks", CalAdminMarks.toString());
      // },

      // Attachment Upload for Admin 
      onAttachmentPress: function (oEvent) {
        ViewModel.setProperty("/BusyDelayAttachment", true);

        var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
        var oUploadCollection = oEvent.getSource();

        // Header Token
        var oCustomerHeaderToken = new sap.m.UploadCollectionParameter({
          name: "x-csrf-token",
          value: "securityTokenFromModel"
        });
        oUploadCollection.addHeaderParameter(oCustomerHeaderToken);

        var obj = {
          "FileContent": fileContent,
          "FileID": Math.floor(Math.random() * 143143),
        };
        ViewModel.oData.Attachments.push(obj);
      },

      onBeforeUploadStarts1: function (oEvent) {
        // Header Slug
        var oCustomerHeaderSlug = new sap.m.UploadCollectionParameter({
          name: "slug",
          value: oEvent.getParameter("fileName")
        });

        oEvent.getParameters().addHeaderParameter(oCustomerHeaderSlug);

        var i = that.getView().getModel();
        var c = new sap.m.UploadCollectionParameter({
          name: "x-csrf-token",
          value: i.getSecurityToken()
        });
        that.token = c.getProperty("value");

        var sAttachSection = "07";
        sStartDate = FYStartDate.slice(0, 10).replaceAll('-', '');
        sEndDate = FYEndDate.slice(0, 10).replaceAll('-', '');
        that.slug = iPernr + "|" + decodeURIComponent(sReqId) + "|" + sAttachSection + "|" + ViewModel.oData.Attachments[0].FileContent.name + "|" + sStartDate + "|" + sEndDate;

        var e = {
          "x-csrf-token": that.token,
          slug: that.slug
        };

        jQuery.ajax({
          type: "POST",
          url: i.sServiceUrl + "/AttachmentSet",
          headers: e,
          cache: false,
          contentType: false,
          processData: false,
          data: ViewModel.oData.Attachments[0].FileContent,
          async: true,
          success: function (e) {
            // Admin Attachment get call
            ViewModel.oData.Attachments = [];
            that.fnGetAttachments();
          },
          error: function (e) {
            ViewModel.setProperty("/BusyDelayAttachment", true);
          }
        })
      },

      // Admin Attachment Success Call
      fnGetAttachments: function () {
        var oBackEndModel = that.getOwnerComponent().getModel();
        ViewModel.setProperty("/BusyDelayAttachment", true);
        var aFilters = [];
        var startDate = new Date(FYStartDate);
        var endDate = new Date(FYEndDate);
        var Request = decodeURIComponent(sReqId);
        aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
        aFilters.push(new sap.ui.model.Filter("RequestId", sap.ui.model.FilterOperator.EQ, Request));
        aFilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate(), 12, 30)));
        aFilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate(), 12, 30)));

        // Attachment Call Get
        oBackEndModel.read("/AttachmentSet()", {
          filters: aFilters,
          success: function (oData, response) {
            oData.results = oData.results.filter(oAttachItem => oAttachItem.AttachSection === '07');
            RepresentoffAttachmentMDL.setData(oData.results);
          },
          error: function (error, response) {
            sap.m.MessageBox.error(error);
            ViewModel.setProperty("/BusyDelayAttachment", false);
          }
        })
      },

      // Admin Attachmnet Open
      onAttachItemOpen1: function (oEvent) {
        var sMediaSrc = oEvent.getSource().getBindingContext("RepresentoffAttachmentMDL").getObject().__metadata.media_src;
        var sAttachmentURI = sMediaSrc.substring(sMediaSrc.indexOf("/sap/"), sMediaSrc.length);
        window.open(sAttachmentURI);
      },

      // Admin Delete Attachment
      onDeleteFileItem: function (oEvent) {
        var oBackEndModel = that.getOwnerComponent().getModel();
        var sAttachmentId = oEvent.getSource().getBindingContext("RepresentoffAttachmentMDL").getObject().AttachmentId;
        oBackEndModel.remove("/AttachmentSet(Pernr=" + iPernr + ",RequestId='" + sReqId + "',AttachmentId='" + encodeURIComponent(sAttachmentId) + "')/$value", {
          success: function (oData, response) {
            that.fnGetAttachments();
          },
          error: function (error, response) {
            sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
          }
        });
      },

      // Validate For Comments and Admin Action
      onCreateValidate: function () {
        if ((that.getView().byId("idAdimAction1").getValue() == "") || (that.getView().byId("idadminComment").getValue() == "")) {
          var msg = "Please enter all mandatory fields to submit the representation";
          sap.m.MessageBox.error(msg, {
            title: "Error"
          });
          return false;
        }
        else if (that.getView().byId("idadminComment").getValueState() == "Error") {
          var msg = "Fields exceed character limit";
          sap.m.MessageBox.error(msg, {
            title: "Error"
          });
          return false;
        }
        else {
          return true;
        }
      },

      // Checkbox Validation 
      fnValidateCheckbox: function () {
        var bCheckBox = that.getView().byId("idDeclCheckBox").getSelected();
        if (bCheckBox == false) {
          sap.m.MessageBox.error("Kindly select the declaration before submit!");
          return false;
        }
        else {
          return true;
        }
      },

      // Payload Call
      onPressSubmit: function () {
        var oPayload = {};

        if (that.onCreateValidate() === false) {
          return;
        }

        if (that.fnValidateCheckbox() == false) {
          return;
        }

        // Header Payload
        oPayload = AppraisalDetailsMDL.oData;
        oPayload.Reqst = "11";
        oPayload.ScreenType = "Representation";

        // Summary Payload
        for (var i = 0; i < OverallSummaryMDL.oData.length; i++) {
          delete OverallSummaryMDL.oData[i].ErrorStateAdmin;
          delete OverallSummaryMDL.oData[i].ErrorStateAdmin;
        }
        oPayload.Summary = OverallSummaryMDL.oData;

        var oBackEndModel = that.getOwnerComponent().getModel();
        oBackEndModel.setUseBatch(false);
        sap.ui.core.BusyIndicator.show(0);

        oBackEndModel.create("/AppraisalDetailsSet()", oPayload, {
          success: (this._fupdateSubmitApprSuccess),
          error: (this._fBackEndInvocationError)
        });
      },

      // Submit Call Success
      _fupdateSubmitApprSuccess: function (oData, response) {
        sap.ui.core.BusyIndicator.hide();
        // ViewModel.setProperty("/busyPage", false);
        if (response.statusCode == "201") {
          sap.m.MessageBox.success("Representation is closed", {
            title: "Success",
            actions: [MessageBox.Action.OK],
            emphasizedAction: sap.m.MessageBox.Action.OK,
            onClose: function (oAction) {
              if (oAction === "OK") {
                that.getOwnerComponent().getRouter().navTo("RepList");
              }
            }
          });
        } else {
          var sMsg = "Error occured at backend: unable to update";
          sap.m.MessageBox.error(sMsg, {
            title: "Error"
          });
        }
      },

      // Editable validation
      fnEditable: function () {
        if ((iLoginPernr == AdminEditable) && (iLoginPernr == AdminPernr)) {
          ViewModel.setProperty("/AdminMarks", true);
          ViewModel.setProperty("/AdminComments", true);
          ViewModel.setProperty("/AdminAction", true);
          ViewModel.setProperty("/uploadButtonInvisible", false);
          that.getView().byId("idSubmit").setEnabled(true);
          ViewModel.setProperty("/editable", true);
        }
        else {
          ViewModel.setProperty("/AdminMarks", false);
          ViewModel.setProperty("/AdminComments", false);
          ViewModel.setProperty("/AdminAction", false);
          ViewModel.setProperty("/editable", false);
          ViewModel.setProperty("/uploadButtonInvisible", true);
          that.getView().byId("idSubmit").setEnabled(false);
          that.getView().byId("idDeclCheckBox").setEnabled(false);
        }
      },

      // Error call 
      _fBackEndInvocationError: function (oData, response) {
        sap.ui.core.BusyIndicator.hide();
        var sMsg;
        if (JSON.parse(oData.responseText).error) {
          sMsg = JSON.parse(oData.responseText).error.message.value;
        } else {
          sMsg = oData.responseText;
        }
        sap.m.MessageBox.error(sMsg);
      },

      // Download the Form
      onPressdownload: function () {
        // window.open("/sap/opu/odata/sap/ZAP_GW_APPRAISAL_SRV/AttachmentSet(Pernr=" + iPernr + ",RequestId='" + sReqId + "',AttachmentId='FORM-AUT')/$value");
        var sServiceURL = that.getView().getModel().sServiceUrl;
        var url = sServiceURL + "/AttachmentSet(Pernr=" + iPernr + ",RequestId='" + sReqId + "',AttachmentId='FORM-AUT')/$value";
        window.open(url, '_parent');
      }


    });
  });
