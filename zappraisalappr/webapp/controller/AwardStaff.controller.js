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

    var
      that,
      iPernr,
      sReqId,
      iLoginPernr,
      AppraisalYearMDL,
      HeaderMDL,
      PersonalInfoMDL,
      PreviousAssignMDL,
      QualificationMDL,
      PromotionMDL,
      TransferMDL,
      TrainingDetailsMDL,
      TrainingNeedMDL,
      HealthMDL,
      DisciplinaryMDL,
      LeaveMDL,
      FYStartDate,
      FYEndDate,
      CommentAuthMDL,
      RatingAuthMDL,
      RatingAttachmentMDL,
      ViewModel,
      AppraisalDetailsMDL,
      ParameterCode,
      iLoginPernr,
      sStartDate,
      sEndDate,
      iTableRowIndex,
      KRAforZoHoValueMDL,
      RatingAchievedMarks,
      fixedValue,
      AchievedMarks,
      RoundofAchievedMark,
      MaxMarksofRating,
      RatingEditable,
      RatingPernr;

    return Controller.extend("zappraisalappr.controller.AwardStaff", {

      onInit: function () {
        this.getOwnerComponent().getRouter().getRoute('AwardStaff').attachPatternMatched(this._onObjectMatched, this);
      },

      onPressNavBack: function () {
        this.getOwnerComponent().getRouter().navTo("APARList");
      },

      handleFullScreen: function () {
        var sLayout = "MidColumnFullScreen";
        that.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
        that.getView().byId("idFull1").setVisible(false);
        that.getView().byId("idExitFull").setVisible(true);
      },

      handleExitFullScreen: function () {
        var sLayout = "TwoColumnsMidExpanded";
        that.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
        that.getView().byId("idFull1").setVisible(true);
        that.getView().byId("idExitFull").setVisible(false);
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
        } else {
          //iLoginPernr = 25153;
          // iLoginPernr = 33308;
          // iLoginPernr = 14295;
          // iLoginPernr = 20150; 
          // iLoginPernr = 24532; 
        }

        var oArgs = this.getView().getModel("oGlobalModel").getProperty("/NavParams");
        if (!oArgs) {
          this.getOwnerComponent().getRouter().navTo("APARList");
          return;
        }
        sReqId = oArgs.RequestId;
        iPernr = parseInt(oArgs.Pernr);
        FYStartDate = oArgs.FiscalYearBegda;
        FYEndDate = oArgs.FiscalYearEndda;
        sLoginAuthority = oArgs.sLoginAuthority;
        FYStartDate = oArgs.FiscalYearBegda;
FYEndDate = oArgs.FiscalYearEndda;
        sReqId = oEvent.getParameter('arguments').RequestId,
          iPernr = oEvent.getParameter('arguments').Pernr,
          FYStartDate = oEvent.getParameter('arguments').FiscalYearBegda,
          FYEndDate = oEvent.getParameter('arguments').FiscalYearEndda,
          that.getView().byId("idExitFull").setVisible(false);

        ViewModel = new JSONModel({
          busyPage: false,
          delayPage: 0,
          BusyPersonalInfo: false,
          BusyQualification: false,
          BusyPromotion: false,
          BusyTransfer: false,
          BusyTraining: false,
          BusyTrainingNeed: false,
          BusyHealth: false,
          BusyLeave: false,
          BusyDisciplinary: false,
          BusySelfAppraisalSum: false,
          BusySelfAppraisalCom: false,
          BusySelfAppraisalAttachment: false,
          BusyDelayAttachment: true,
          delayPage: 0,
          BusyDelayPersonalInfo: 0,
          BusyDelayQualification: 0,
          BusyDelayPromotion: 0,
          BusyDelayTransfer: 0,
          BusyDelayTraining: 0,
          BusyDelayTrainingNeed: 0,
          BusyDelayHealth: 0,
          BusyDelayLeave: 0,
          BusyDelayDisciplinary: 0,
          BusyAttachment: 0,
          Attachments: [],
          CommentAuthRowcount: 0,
          ratingRowcount: 0,
          RatingAchievedMarks: 0,
          MaxMarksofRating: 0,
          AuthorityAttachment: true,
          uploadEnabled: true,
          uploadButtonInvisible: true,
          fixedValue: 0,
          RoundofAchievedMark: 0,
          Marks: true,
          Comments: true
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

        QualificationMDL = new JSONModel([]);
        that.getView().setModel(QualificationMDL, "QualificationMDL");

        PromotionMDL = new JSONModel([]);
        that.getView().setModel(PromotionMDL, "PromotionMDL");

        TransferMDL = new JSONModel([]);
        that.getView().setModel(TransferMDL, "TransferMDL");

        TrainingDetailsMDL = new JSONModel([]);
        that.getView().setModel(TrainingDetailsMDL, "TrainingDetailsMDL");

        TrainingNeedMDL = new JSONModel([]);
        that.getView().setModel(TrainingNeedMDL, "TrainingNeedMDL");

        LeaveMDL = new JSONModel([]);
        that.getView().setModel(LeaveMDL, "LeaveMDL");

        DisciplinaryMDL = new JSONModel([]);
        that.getView().setModel(DisciplinaryMDL, "DisciplinaryMDL");

        HealthMDL = new JSONModel([]);
        that.getView().setModel(HealthMDL, "HealthMDL");

        PersonalInfoMDL = new JSONModel([]);
        that.getView().setModel(PersonalInfoMDL, "PersonalInfoMDL");

        PreviousAssignMDL = new JSONModel([]);
        that.getView().setModel(PreviousAssignMDL, "PreviousAssignMDL");

        RatingAuthMDL = new JSONModel([]);
        that.getView().setModel(RatingAuthMDL, "RatingAuthMDL");

        CommentAuthMDL = new JSONModel([]);
        that.getView().setModel(CommentAuthMDL, "CommentAuthMDL");

        AppraisalDetailsMDL = new JSONModel([]);
        that.getView().setModel(AppraisalDetailsMDL, "AppraisalDetailsMDL");

        // Rating Attachment Tab Attachment 
        RatingAttachmentMDL = new JSONModel([]);
        that.getView().setModel(RatingAttachmentMDL, "RatingAttachmentMDL");

        // Value Help
        KRAforZoHoValueMDL = new JSONModel([]);
        that.getView().setModel(KRAforZoHoValueMDL, "KRAforZoHoValueMDL");

        that.getView().getModel("oGlobalModel").setProperty("/Submit", false);
        that.getView().getModel("oGlobalModel").setProperty("/Save", false);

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
        that.fGetAppraiseeDetails();
      },

      // Apprisal Detail Set
      _fGetAppraisalInfo: function () {
        var oBackEndModel = this.getOwnerComponent().getModel();
        sap.ui.core.BusyIndicator.show();

        var sAppraisalInfoCall = "Pernr=" + iPernr + ",RequestId='" + sReqId + "',FiscalYearBegda=datetime'" + encodeURIComponent(FYStartDate) + "',FiscalYearEndda=datetime'" + encodeURIComponent(FYEndDate) + "'";

        //Appraisal details
        oBackEndModel.read("/AppraisalDetailsSet(" + sAppraisalInfoCall + ")", {
          // filters: aFilters,
          success: (that._fGetAppraisalDetailsInfoSuccess),
          error: (that._fBackEndInvocationError)
        });
      },

      // Appraisal details Success 
      _fGetAppraisalDetailsInfoSuccess: function (oData) {
        sap.ui.core.BusyIndicator.hide();
        that.getView().getModel("AppraisalDetailsMDL").setData(oData);
        RatingPernr = AppraisalDetailsMDL.oData.RatingPernr;
        RatingEditable = AppraisalDetailsMDL.oData.CurrentApprovalPernr;
      },

      // Appraisee Details Tab
      fGetAppraiseeDetails: function () {
        var oBackEndModel = this.getOwnerComponent().getModel();
        sap.ui.core.BusyIndicator.show();
        var aFilters = [];
        var startDate = new Date(FYStartDate);
        var endDate = new Date(FYEndDate);
        aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
        aFilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate(), 12, 30)));
        aFilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate(), 12, 30)));

        // for Transfer and Promotion all data from start - 08.06.2023
        var aFilters1 = [];
        aFilters1.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
        aFilters1.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, new Date(1900, 3, 1, 12, 30)));
        aFilters1.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate(), 12, 30)));

        var sPersonalInfoCall = encodeURIComponent("Pernr=" + iPernr + ",FiscalYearBegda=datetime'" + FYStartDate + "',FiscalYearEndda=datetime'" + FYEndDate + "'");

        //Personal details
        oBackEndModel.read("/PersonalInfoSet(" + sPersonalInfoCall + ")", {
          success: (that._fGetPersonalInfoSuccess),
          error: (that._fBackEndInvocationError)
        });

        // Promotion details
        oBackEndModel.read("/PromotionSet()", {
          filters: aFilters1,
          success: (that._fGetPromotionInfoSuccess),
          error: (that._fBackEndInvocationError)
        });

        // Transfer Details
        oBackEndModel.read("/TransferSet()", {
          filters: aFilters1,
          success: (that._fGetTransferInfoSuccess),
          error: (that._fBackEndInvocationError)
        });

        // Qualification Details
        oBackEndModel.read("/QualificationSet()", {
          filters: aFilters,
          success: (that._fGetQualifiactionInfoSuccess),
          error: (that._fBackEndInvocationError)
        });

        // Training Details
        oBackEndModel.read("/TrainingDetailsSet()", {
          filters: aFilters,
          success: (that._fGetTrainingInfoSuccess),
          error: (that._fBackEndInvocationError)
        });

        // Health Details
        oBackEndModel.read("/HealthDetailsSet()", {
          filters: aFilters,
          success: (that._fGetHealthInfoSuccess),
          error: (that._fBackEndInvocationError)
        });

        // Training Needs Details
        oBackEndModel.read("/TrainingNeedSet()", {
          filters: aFilters,
          success: (that._fGetTrainingNeedsInfoSuccess),
          error: (that._fBackEndInvocationError)
        });

        // Leave Details
        oBackEndModel.read("/LeaveDetailsSet()", {
          filters: aFilters,
          success: (that._fGetLeaveInfoSuccess),
          error: (that._fBackEndInvocationError)
        });

        // Disciplinary Details
        oBackEndModel.read("/DisciplinaryDetailsSet()", {
          filters: aFilters,
          success: (that._fGetDisciplinaryInfoSuccess),
          error: (that._fBackEndInvocationError)
        });
      },

      // personal Details
      _fGetPersonalInfoSuccess: function (oData) {
        sap.ui.core.BusyIndicator.hide();
        that.getView().getModel("PersonalInfoMDL").setData(oData);
      },

      // Qualification Details
      _fGetQualifiactionInfoSuccess: function (oData) {
        sap.ui.core.BusyIndicator.hide();
        that.getView().getModel("QualificationMDL").setData(oData.results);
      },

      // Promotion Details
      _fGetPromotionInfoSuccess: function (oData) {
        sap.ui.core.BusyIndicator.hide();
        that.getView().getModel("PromotionMDL").setData(oData.results);
      },

      // Transfer Details 
      _fGetTransferInfoSuccess: function (oData) {
        sap.ui.core.BusyIndicator.hide();
        that.getView().getModel("TransferMDL").setData(oData.results);
      },

      // Training Details
      _fGetTrainingInfoSuccess: function (oData) {
        sap.ui.core.BusyIndicator.hide();
        that.getView().getModel("TrainingDetailsMDL").setData(oData.results);
      },

      // Training Details
      _fGetTrainingNeedsInfoSuccess: function (oData) {
        sap.ui.core.BusyIndicator.hide();
        that.getView().getModel("TrainingNeedMDL").setData(oData.results);
      },

      // Health Details
      _fGetHealthInfoSuccess: function (oData) {
        sap.ui.core.BusyIndicator.hide();
        that.getView().getModel("HealthMDL").setData(oData.results);
      },

      // Leave Details
      _fGetLeaveInfoSuccess: function (oData) {
        sap.ui.core.BusyIndicator.hide();
        that.getView().getModel("LeaveMDL").setData(oData.results);
      },

      // Disciplinary Details
      _fGetDisciplinaryInfoSuccess: function (oData) {
        sap.ui.core.BusyIndicator.hide();
        that.getView().getModel("DisciplinaryMDL").setData(oData.results);
      },

      // Section change 
      onChangeSection: function (oEvent) {
        var oTitle = oEvent.mParameters.section.mProperties.title;
        if (oTitle == "Appraise Information" || oTitle == "APPRAISE INFORMATION") {
          this.getView().byId("idSave").setVisible(false);
          this.getView().byId("idSubmit").setVisible(false);
          that.fGetAppraiseeDetails();
        }
        if (oTitle == "Rating Authority" || oTitle == "RATING AUTHORITY") {
          this.getView().byId("idSave").setVisible(true);
          this.getView().byId("idSubmit").setVisible(true);
          that.fGetRatingDetails();
          that.fnEditable();
        }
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

        //Authority Feedback  Comment Details 
        oBackEndModel.read("/CommentSet()", {
          filters: aFilters,
          success: (that._fGetCommentInfoSuccess),
          error: (that._fBackEndInvocationError)
        });

        that.fnGetAttachments();
      },


      // Award staff Succes
      _fGetAwardStaffInfoSuccess: function (oData) {
        sap.ui.core.BusyIndicator.hide();
        that.getView().getModel("RatingAuthMDL").setData(oData.results);
        that.getView().getModel("ViewModel").setProperty("/ratingRowcount", oData.results.length);
        MaxMarksofRating = 0, RatingAchievedMarks = 0;
        for (let i = 0; i < oData.results.length; i++) {
          MaxMarksofRating = MaxMarksofRating + Number(oData.results[i].MaxMarks);
          RatingAchievedMarks = RatingAchievedMarks + Number(RatingAuthMDL.oData[i].MarksAlloted);
        }
        ViewModel.setProperty("/MaxMarksofRating", MaxMarksofRating.toString());
        // ViewModel.setProperty("/RatingAchievedMarks", RatingAchievedMarks.toString());
        AppraisalDetailsMDL.setProperty("/RatingMarks", RatingAchievedMarks.toString());
        fixedValue = '100';
        RoundofAchievedMark = (Number(RatingAchievedMarks) * Number(fixedValue)) / Number(MaxMarksofRating);
        AchievedMarks = (Math.round(RoundofAchievedMark * 100) / 100).toString();
        AppraisalDetailsMDL.setProperty("/AchievedMarks", AchievedMarks.toString());
      },


      // Comment of Rating Success
      _fGetCommentInfoSuccess: function (oData) {
        sap.ui.core.BusyIndicator.hide();
        that.getView().getModel("CommentAuthMDL").setData(oData.results);
        that.getView().getModel("ViewModel").setProperty("/CommentAuthRowcount", oData.results.length);
      },

      // Attachment Upload for Authority 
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

        sStartDate = FYStartDate.slice(0, 10).replaceAll('-', '');
        sEndDate = FYEndDate.slice(0, 10).replaceAll('-', '');
        var sAttachSection = '05';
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
            // Authority Attachment get call
            ViewModel.oData.Attachments = [];
            that.fnGetAttachments();
          },
          error: function (e) {
            ViewModel.setProperty("/BusyDelayAttachment", true);
          }
        })
      },

      // Authority Attachment Success Call
      fnGetAttachments: function () {
        var oBackEndModel = this.getOwnerComponent().getModel();
        ViewModel.setProperty("/BusyDelayAttachment", true);
        var aFilters = [];
        var startDate = new Date(FYStartDate);
        var endDate = new Date(FYEndDate);
        var Request = decodeURIComponent(sReqId);
        aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
        aFilters.push(new sap.ui.model.Filter("RequestId", sap.ui.model.FilterOperator.EQ, Request));
        aFilters.push(new sap.ui.model.Filter("AttachSection", sap.ui.model.FilterOperator.EQ, "05"));
        aFilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate(), 12, 30)));
        aFilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate(), 12, 30)));

        oBackEndModel.read("/AttachmentSet()", {
          filters: aFilters,
          success: function (oData, response) {
            RatingAttachmentMDL.setData(oData.results);
          },
          error: function (error, response) {
            sap.m.MessageBox.error(error);
            ViewModel.setProperty("/BusyDelayAttachment", false);
          }
        })
      },

      // Authority Attachmnet Open
      onAttachItemOpen: function (oEvent) {
        let sMediaSrc = oEvent.getSource().getBindingContext("RatingAttachmentMDL").getObject().__metadata.media_src;
        let sAttachmentURI = sMediaSrc.substring(sMediaSrc.indexOf("/sap/"), sMediaSrc.length);
        window.open(sAttachmentURI);
      },

      // Value Help Call 
      onPressValueHelp: function (oEvent) {
        if (!that.ValueHelpDialog) {
          that.ValueHelpDialog = sap.ui.xmlfragment("ValueHelpDialog",
            "zappraisalappr.Fragment.TargetCriteria", that);
          that.getView().addDependent(that.ValueHelpDialog);
        }
        that.ValueHelpDialog.open();

        // var sRowID = oEvent.getSource().oParent.sId.split('-')[oEvent.getSource().oParent.sId.split('-').length - 1];
        // iTableRowIndex = Number(sRowID.slice(3));

        var sRowID = oEvent.getSource().getBindingContext("RatingAuthMDL").getPath();
        iTableRowIndex = Number(sRowID.slice(1));

        ParameterCode = RatingAuthMDL.oData[iTableRowIndex].ParameterCode;
        ViewModel.setProperty("/CurrentTable", oEvent.getSource().oParent.mAggregations.cells[0].mBindingInfos.text.parts[0].model);
        that.fGetTargetCriteria();
      },


      fGetTargetCriteria: function () {
        var oBackEndModel = this.getOwnerComponent().getModel();
        oBackEndModel.callFunction("/TargetCriteria", {
          urlParameters: {
            Pernr: iPernr,
            FisicalYearBegda: FYStartDate,
            FisicalYearEndda: FYEndDate,
            ParameterCode: ParameterCode,
            DimensionType: 'AWD'
          },
          success: function (oData, response) {
            KRAforZoHoValueMDL.setData(oData.results);
          },
          error: (that._fBackEndInvocationError)
        })
      },

      onPressTargetCriteria: function (oEvent) {
        if (ViewModel.oData.CurrentTable == "RatingAuthMDL") {
          RatingAuthMDL.oData[iTableRowIndex].MarksAlloted = oEvent.getSource().getBindingContext("KRAforZoHoValueMDL").getProperty("Key");
          RatingAchievedMarks = 0;
          for (var i = 0; i < RatingAuthMDL.oData.length; i++) {
            RatingAchievedMarks = RatingAchievedMarks + Number(RatingAuthMDL.oData[i].MarksAlloted);
          }
          AppraisalDetailsMDL.setProperty("/RatingMarks", RatingAchievedMarks.toString());
          fixedValue = '100';
          RoundofAchievedMark = (Number(RatingAchievedMarks) * Number(fixedValue)) / Number(MaxMarksofRating);
          AchievedMarks = (Math.round(RoundofAchievedMark * 100) / 100).toString();
          AppraisalDetailsMDL.setProperty("/AchievedMarks", AchievedMarks.toString());
        }

        RatingAuthMDL.refresh();
        that.ValueHelpDialog.destroy();
        that.ValueHelpDialog = null;
      },

      onDialogClose: function () {
        that.ValueHelpDialog.destroy();
        that.ValueHelpDialog = null;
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

      onPressSave: function () {
        var oPayload = {};

        // Header 
        oPayload = AppraisalDetailsMDL.oData;

        // Award Staff Palyoad
        oPayload.AwardStaffDimensions = RatingAuthMDL.oData;

        // Authority Comments Payload
        oPayload.Comments = CommentAuthMDL.oData;

        var oBackEndModel = this.getOwnerComponent().getModel();
        oBackEndModel.setUseBatch(false);
        sap.ui.core.BusyIndicator.show(0);

        oBackEndModel.create("/AppraisalDetailsSet()", oPayload, {
          success: (this._fupdateSaveApprSuccess),
          error: (this._fBackEndInvocationError1)
        });
      },

      _fupdateSaveApprSuccess: function (oData, response) {
        sap.ui.core.BusyIndicator.hide();
        // ViewModel.setProperty("/busyPage", false);

        if (response.statusCode == "201") {
          sap.m.MessageBox.success("Performance Appraisal form has been Saved", {
            title: "Success",
            actions: [MessageBox.Action.OK],
            emphasizedAction: sap.m.MessageBox.Action.OK,
            onClose: function () {}
          });
        } else {
          var sMsg = "Error occured at backend: unable to update";
          sap.m.MessageBox.error(sMsg, {
            title: "Error"
          });
        }
      },

      onPressSubmit: function () {
        var oPayload = {};

        // Header 
        oPayload = AppraisalDetailsMDL.oData;
        oPayload.Reqst = (10).toString();

        // Award Staff Palyoad
        oPayload.AwardStaffDimensions = RatingAuthMDL.oData;

        // Authority Comments Payload
        oPayload.Comments = CommentAuthMDL.oData;

        var oBackEndModel = this.getOwnerComponent().getModel();
        oBackEndModel.setUseBatch(false);
        sap.ui.core.BusyIndicator.show(0);

        oBackEndModel.create("/AppraisalDetailsSet()", oPayload, {
          success: (this._fupdateSubmitApprSuccess),
          error: (this._fBackEndInvocationError1)
        });
      },

      _fupdateSubmitApprSuccess: function (oData, response) {
        sap.ui.core.BusyIndicator.hide();
        // ViewModel.setProperty("/busyPage", false);

        if (response.statusCode == "201") {
          sap.m.MessageBox.success("Performance Appraisal form has been Submitted", {
            title: "Success",
            actions: [MessageBox.Action.OK],
            emphasizedAction: sap.m.MessageBox.Action.OK,
            onClose: function (oAction) {
              if (oAction === "OK") {
                that.getOwnerComponent().getRouter().navTo("APARList");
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

      _fBackEndInvocationError1: function (oData, response) {
        sap.ui.core.BusyIndicator.hide();
        that.getView().byId("idBtnApprove").setEnabled(true);
        sap.m.MessageToast.show("Error");
        var sMsg;
        if (JSON.parse(oData.responseText)) {
          // sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
          sMsg = JSON.parse(oData.responseText).error.message.value;
        } else {
          sMsg = oData.responseText;
        }

        sap.m.MessageBox.error(sMsg, {
          title: "Error",
          actions: [sap.m.MessageBox.Action.OK],
          emphasizedAction: sap.m.MessageBox.Action.OK,
          onClose: function (oAction) {
            // if (oAction === "OK") {
            //     // that.getOwnerComponent().getRouter().navTo("");
            // }
          }
        });
      },

      fnEditable: function () {
        if ((iLoginPernr == RatingEditable) && (iLoginPernr == RatingPernr)) {
          ViewModel.setProperty("/Marks", true);
          ViewModel.setProperty("/Comments", true);
          ViewModel.setProperty("/uploadButtonInvisible", false);
        } else {
          ViewModel.setProperty("/Marks", false);
          ViewModel.setProperty("/Comments", false);
          that.getView().byId("idSave").setEnabled(false);
          that.getView().byId("idSubmit").setEnabled(false);
          ViewModel.setProperty("/uploadButtonInvisible", true);
          // ViewModel.setProperty("/uploadEnabled", true);
        }
      },

      // Download the Form
      onPressdownload: function () {
        // window.open("/sap/opu/odata/sap/ZAP_GW_APPRAISAL_SRV/AttachmentSet(Pernr=" + iPernr + ",RequestId='" + sReqId + "',AttachmentId='FORM-AUT')/$value");
        var sServiceURL = that.getView().getModel().sServiceUrl;
        var url = sServiceURL + "/AttachmentSet(Pernr=" + iPernr + ",RequestId='" + sReqId + "',AttachmentId='FORM-AUT')/$value";
        window.open(url, '_parent');
      }
    });
  }
);