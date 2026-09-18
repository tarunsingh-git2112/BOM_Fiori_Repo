sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
  ],
  function (Controller, JSONModel, MessageBox) {
    "use strict";

    var that,
      AppraisalYearMDL,
      HeaderMDL,
      iPernr,
      iLoginPernr,
      sReqId,
      FYStartDate,
      FYEndDate,
      AdminPernr,
      AdminEditable,
      ViewModel,
      RepRatingAuthMDL,
      ApprisaeeRatingAttachmentMDL,
      AppraisalDetailsMDL,
      AwardAttachmentMDL;

    return Controller.extend("zappraisalappr.controller.RepresentAward", {
      onInit: function () {
        this.getOwnerComponent().getRouter().getRoute('RepresentAward').attachPatternMatched(this._onObjectMatched, this);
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

      _onObjectMatched: async function (oEvent) {
        that = this;

        var sLoginUserId = sap.ushell.Container.getService("UserInfo").getUser().getId();
        if (sLoginUserId !== 'DEFAULT_USER') {
          iLoginPernr = Number(sLoginUserId.substr(1, sLoginUserId.length));
        }
        else {
          iLoginPernr = 33343;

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
          RatingMarks: true,
          RatingComments: true,
          RatingAction: true,
          editable: true
        });
        that.getView().setModel(ViewModel, "ViewModel");

        AppraisalYearMDL = new JSONModel([]);
        that.getView().setModel(AppraisalYearMDL, "AppraisalYearMDL");


        var startDate = FYStartDate.split("-")[0];
        var endDate = FYEndDate.split("-")[0];

        that.getView().getModel("ViewModel").setProperty("/StartYear", startDate);
        that.getView().getModel("ViewModel").setProperty("/EndYear", endDate);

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
        
        HeaderMDL = new JSONModel([]);
        that.getView().setModel(HeaderMDL, "HeaderMDL");

        AppraisalDetailsMDL = new JSONModel([]);
        that.getView().setModel(AppraisalDetailsMDL, "AppraisalDetailsMDL");

        RepRatingAuthMDL = new JSONModel([]);
        that.getView().setModel(RepRatingAuthMDL, "RepRatingAuthMDL");

        ApprisaeeRatingAttachmentMDL = new JSONModel([]);
        that.getView().setModel(ApprisaeeRatingAttachmentMDL, "ApprisaeeRatingAttachmentMDL");

        AwardAttachmentMDL = new JSONModel([]);
        that.getView().setModel(AwardAttachmentMDL, "AwardAttachmentMDL");

        var sHeaderCall = encodeURIComponent("Pernr=" + iPernr + ",FiscalYearBegda=datetime'" + FYStartDate + "',FiscalYearEndda=datetime'" + FYEndDate + "'");
        //Displaying Header details
        var oBackEndModel = this.getOwnerComponent().getModel();
        oBackEndModel.read("/EmployeeInfoSet(" + sHeaderCall + ")", {
          success: (that._fGetHeaderSuccess),
          error: (that._fBackEndInvocationError)
        });
      },

      _fGetHeaderSuccess: function (oData) {
        sap.ui.core.BusyIndicator.hide();
        that.getView().getModel("HeaderMDL").setData(oData);

        that._fGetAppraisalInfo();

      },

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

      _fGetAppraisalDetailsInfoSuccess: function (oData) {
        sap.ui.core.BusyIndicator.hide();
        that.getView().getModel("AppraisalDetailsMDL").setData(oData);

        AdminPernr = AppraisalDetailsMDL.oData.AdminPernr;
        AdminEditable = AppraisalDetailsMDL.oData.CurrentApprovalPernr;

        that.fGetRatingDetails();
        that.fnEditable();
        // that.fGetAttachmentofAppraisee();

      },

      //  // Appraisee Attachment Call  
      //  fGetAttachmentofAppraisee: function () {
      //   var oBackEndModel = that.getOwnerComponent().getModel();
      //   ViewModel.setProperty("/BusyDelayAttachment", true);
      //   var aFilters = [];
      //   var startDate = new Date(FYStartDate);
      //   var endDate = new Date(FYEndDate);
      //   var Request = decodeURIComponent(sReqId);
      //   aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
      //   aFilters.push(new sap.ui.model.Filter("RequestId", sap.ui.model.FilterOperator.EQ, Request));
      //   aFilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate(), 12, 30)));
      //   aFilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate(), 12, 30)));

      //   // Attachment Call Get
      //   oBackEndModel.read("/AttachmentSet()", {
      //     filters: aFilters,
      //     success: function (oData) {
      //       oData.results = oData.results.filter(oAttachItem => oAttachItem.AttachSection === '06');
      //       ApprisaeeRatingAttachmentMDL.setData(oData.results);
      //     },
      //     error: function (error, response) {
      //       sap.m.MessageBox.error(error);
      //       ViewModel.setProperty("/BusyDelayAttachment", false);
      //     }
      //   })
      // },

      // Apprisaee Attachmnet Open
      onAttachItemOpen: function (oEvent) {
        var sMediaSrc = oEvent.getSource().getBindingContext("ApprisaeeRatingAttachmentMDL").getObject().__metadata.media_src;
        var sAttachmentURI = sMediaSrc.substring(sMediaSrc.indexOf("/sap/"), sMediaSrc.length);
        window.open(sAttachmentURI);
      },

      // Award Details Set
      fGetRatingDetails: function () {
        var oBackEndModel = this.getOwnerComponent().getModel();
        sap.ui.core.BusyIndicator.show();
        var aFilters = [];
        var startDate = new Date(FYStartDate);
        var endDate = new Date(FYEndDate);
        aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
        aFilters.push(new sap.ui.model.Filter("RequestId", sap.ui.model.FilterOperator.EQ, sReqId));
        aFilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate(), 12, 30)));
        aFilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate(), 12, 30)));

        oBackEndModel.read("/AwardStaffDimensionSet()", {
          filters: aFilters,
          success: (that._fGetAwardStaffInfoSuccess),
          error: (that._fBackEndInvocationError)
        });

        that.fnGetAttachments();
      },


      // Award staff Succes
      _fGetAwardStaffInfoSuccess: function (oData) {
        sap.ui.core.BusyIndicator.hide();
        that.getView().getModel("RepRatingAuthMDL").setData(oData.results);
        that.getView().getModel("ViewModel").setProperty("/CommentAuthRowcount", oData.results.length);
        var MaxMarks = 0;
        for (var i = 0; i < oData.results.length; i++) {
          MaxMarks = MaxMarks + Number(oData.results[i].MaxMarks);
        }
        ViewModel.setProperty("/MaxMarks", MaxMarks.toString());
      },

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
        var sStartDate = FYStartDate.slice(0, 10).replaceAll('-', '');
        var sEndDate = FYEndDate.slice(0, 10).replaceAll('-', '');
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
            // oData.results = oData.results.filter(oAttachItem => oAttachItem.AttachSection === '07');
            AwardAttachmentMDL.setData(oData.results.filter(oAttachItem => oAttachItem.AttachSection === '07'));
            // oData.results = oData.results.filter(oAttachItem => oAttachItem.AttachSection === '06');
            ApprisaeeRatingAttachmentMDL.setData(oData.results.filter(oAttachItem => oAttachItem.AttachSection === '06'));
          },
          error: function (error, response) {
            sap.m.MessageBox.error(error);
            ViewModel.setProperty("/BusyDelayAttachment", false);
          }
        })
      },

      // Admin Attachmnet Open
      onAttachItemOpen1: function (oEvent) {
        var sMediaSrc = oEvent.getSource().getBindingContext("AwardAttachmentMDL").getObject().__metadata.media_src;
        var sAttachmentURI = sMediaSrc.substring(sMediaSrc.indexOf("/sap/"), sMediaSrc.length);
        window.open(sAttachmentURI);
      },

      // Admin Delete Attachment
      onDeleteFileItem: function (oEvent) {
        var oBackEndModel = that.getOwnerComponent().getModel();
        var sAttachmentId = oEvent.getSource().getBindingContext("AwardAttachmentMDL").getObject().AttachmentId;
        oBackEndModel.remove("/AttachmentSet(Pernr=" + iPernr + ",RequestId='" + sReqId + "',AttachmentId='" + encodeURIComponent(sAttachmentId) + "')/$value", {
          success: function (oData, response) {
            that.fnGetAttachments();
          },
          error: function (error, response) {
            sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
          }
        });
      },

      onChangeRevisedMarks: function (oEvent) {
        if (Number(oEvent.getSource().getValue()) > 100) {
          sap.m.MessageBox.error("Resived Marks Cannot be greater than 100!");
          that.getView().getModel("AppraisalDetailsMDL").setProperty("/AdminMarks", "");
        }
      },

      // Validate For Comments and Admin Action
      onCreateValidate: function () {
        if ((that.getView().byId("idAdimAction1").getValue() == "") || (that.getView().byId("idadminComment").getValue() == "") || (that.getView().byId("idadminmarks").getValue() == "")) {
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

      onPressSubmit: function () {
        var oPayload = {};

        if (that.onCreateValidate() === false) {
          return;
        }
        // Header Payload
        oPayload = AppraisalDetailsMDL.oData;
        oPayload.Reqst = "11";
        oPayload.ScreenType = "Representation";

        // Summary Payload
        for (var i = 0; i < RepRatingAuthMDL.oData.length; i++) {
          delete RepRatingAuthMDL.oData[i].ErrorStateAdmin;
          delete RepRatingAuthMDL.oData[i].ErrorStateAdmin;
        }
        // Award Staff Palyoad
        oPayload.AwardStaffDimensions = RepRatingAuthMDL.oData;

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
          ViewModel.setProperty("/RatingMarks", true);
          ViewModel.setProperty("/RatingComments", true);
          ViewModel.setProperty("/RatingAction", true);
          ViewModel.setProperty("/uploadButtonInvisible", false);
          that.getView().byId("idSubmit").setEnabled(true);
          ViewModel.setProperty("/editable", true);
        }
        else {
          ViewModel.setProperty("/RatingMarks", false);
          ViewModel.setProperty("/RatingComments", false);
          ViewModel.setProperty("/RatingAction", false);
          ViewModel.setProperty("/editable", false);
          ViewModel.setProperty("/uploadButtonInvisible", true);
          that.getView().byId("idSubmit").setEnabled(false);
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
